using DevMesh.Application.Common;
using DevMesh.Application.DTOs;
using DevMesh.Application.Interfaces;
using DevMesh.Domain.Entities;
using DevMesh.Domain.Enums;

namespace DevMesh.Application.Services;

public sealed class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtTokenService _tokens;

    public AuthService(IUserRepository users, IPasswordHasher hasher, IJwtTokenService tokens)
    {
        _users = users;
        _hasher = hasher;
        _tokens = tokens;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        if (await _users.ExistsByEmailAsync(normalizedEmail, ct))
        {
            throw new AppException("An account with this email already exists.", 409);
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = normalizedEmail,
            PasswordHash = _hasher.Hash(request.Password),
            Role = UserRole.Developer,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _users.AddAsync(user, ct);
        return await IssueTokensAsync(user, ct);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _users.GetByEmailAsync(normalizedEmail, ct);
        if (user is null || !_hasher.Verify(request.Password, user.PasswordHash))
        {
            throw new AppException("Invalid email or password.", 401);
        }

        return await IssueTokensAsync(user, ct);
    }

    public async Task<AuthResponseDto> RefreshAsync(RefreshTokenRequest request, CancellationToken ct = default)
    {
        var hash = _tokens.HashToken(request.RefreshToken);
        var stored = await _users.GetActiveRefreshTokenAsync(hash, ct);
        if (stored is null || stored.ExpiresAt <= DateTime.UtcNow)
        {
            throw new AppException("Refresh token is invalid or expired.", 401);
        }

        stored.RevokedAt = DateTime.UtcNow;
        var user = await _users.GetByIdAsync(stored.UserId, ct)
            ?? throw new AppException("Account no longer exists.", 401);

        return await IssueTokensAsync(user, ct);
    }

    public async Task LogoutAsync(LogoutRequest request, CancellationToken ct = default)
    {
        var hash = _tokens.HashToken(request.RefreshToken);
        var stored = await _users.GetActiveRefreshTokenAsync(hash, ct);
        if (stored is not null)
        {
            stored.RevokedAt = DateTime.UtcNow;
            await _users.SaveChangesAsync(ct);
        }
    }

    private async Task<AuthResponseDto> IssueTokensAsync(User user, CancellationToken ct)
    {
        var (accessToken, expiresAt) = _tokens.GenerateAccessToken(user);
        var rawRefreshToken = _tokens.GenerateRefreshToken();

        await _users.AddRefreshTokenAsync(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = _tokens.HashToken(rawRefreshToken),
            ExpiresAt = DateTime.UtcNow.AddDays(14)
        }, ct);

        await _users.SaveChangesAsync(ct);

        return new AuthResponseDto(
            accessToken,
            rawRefreshToken,
            expiresAt,
            new UserProfileDto(user.Id, user.FullName, user.Email, user.Role.ToString(), user.CreatedAt));
    }
}

public sealed class ProjectService : IProjectService
{
    private readonly IProjectRepository _projects;

    public ProjectService(IProjectRepository projects)
    {
        _projects = projects;
    }

    public Task<PagedResult<ProjectSummaryDto>> ListAsync(Guid userId, string? search, int page, int pageSize, CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        return _projects.ListForUserAsync(userId, search, page, pageSize, ct);
    }

    public async Task<ProjectSummaryDto> GetByIdAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        return await _projects.GetSummaryByIdAsync(id, userId, ct)
            ?? throw new AppException("Project not found.", 404);
    }

    public async Task<ProjectSummaryDto> CreateAsync(Guid userId, CreateProjectRequest request, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var project = new Project
        {
            UserId = userId,
            Name = request.Name.Trim(),
            Description = (request.Description ?? string.Empty).Trim(),
            CreatedAt = now,
            UpdatedAt = now,
            Environments = new List<Domain.Entities.Environment>
            {
                new() { Name = "Development", CreatedAt = now },
                new() { Name = "Staging", CreatedAt = now },
                new() { Name = "Production", CreatedAt = now }
            }
        };

        await _projects.AddAsync(project, ct);
        await _projects.SaveChangesAsync(ct);

        return await _projects.GetSummaryByIdAsync(project.Id, userId, ct)
            ?? throw new AppException("Unable to load newly created project.", 500);
    }

    public async Task<ProjectSummaryDto> UpdateAsync(Guid id, Guid userId, UpdateProjectRequest request, CancellationToken ct = default)
    {
        var project = await _projects.GetOwnedByIdAsync(id, userId, ct)
            ?? throw new AppException("Project not found.", 404);

        project.Name = request.Name.Trim();
        project.Description = (request.Description ?? string.Empty).Trim();
        project.UpdatedAt = DateTime.UtcNow;
        await _projects.SaveChangesAsync(ct);

        return await _projects.GetSummaryByIdAsync(project.Id, userId, ct)
            ?? throw new AppException("Unable to load updated project.", 500);
    }

    public async Task DeleteAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        var project = await _projects.GetOwnedByIdAsync(id, userId, ct)
            ?? throw new AppException("Project not found.", 404);

        _projects.Remove(project);
        await _projects.SaveChangesAsync(ct);
    }
}
