using DevMesh.Application.Common;
using DevMesh.Application.DTOs;
using DevMesh.Domain.Entities;

namespace DevMesh.Application.Interfaces;

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string passwordHash);
}

public interface IJwtTokenService
{
    (string AccessToken, DateTime ExpiresAt) GenerateAccessToken(User user);
    string GenerateRefreshToken();
    string HashToken(string rawToken);
}

public interface ISecretProtector
{
    string Protect(string plaintext);
    string Unprotect(string ciphertext);
}

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default);
    Task<bool> ExistsByEmailAsync(string normalizedEmail, CancellationToken ct = default);
    Task AddAsync(User user, CancellationToken ct = default);
    Task<RefreshToken?> GetActiveRefreshTokenAsync(string tokenHash, CancellationToken ct = default);
    Task AddRefreshTokenAsync(RefreshToken token, CancellationToken ct = default);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IProjectRepository
{
    Task<PagedResult<ProjectSummaryDto>> ListForUserAsync(
        Guid userId,
        string? search,
        int page,
        int pageSize,
        CancellationToken ct = default);
    Task<Project?> GetOwnedByIdAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task<ProjectSummaryDto?> GetSummaryByIdAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task AddAsync(Project project, CancellationToken ct = default);
    void Remove(Project project);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponseDto> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<AuthResponseDto> RefreshAsync(RefreshTokenRequest request, CancellationToken ct = default);
    Task LogoutAsync(LogoutRequest request, CancellationToken ct = default);
}

public interface IProjectService
{
    Task<PagedResult<ProjectSummaryDto>> ListAsync(Guid userId, string? search, int page, int pageSize, CancellationToken ct = default);
    Task<ProjectSummaryDto> GetByIdAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task<ProjectSummaryDto> CreateAsync(Guid userId, CreateProjectRequest request, CancellationToken ct = default);
    Task<ProjectSummaryDto> UpdateAsync(Guid id, Guid userId, UpdateProjectRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, Guid userId, CancellationToken ct = default);
}
