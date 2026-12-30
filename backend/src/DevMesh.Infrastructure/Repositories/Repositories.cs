using DevMesh.Application.Common;
using DevMesh.Application.DTOs;
using DevMesh.Application.Interfaces;
using DevMesh.Domain.Entities;
using DevMesh.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DevMesh.Infrastructure.Repositories;

public sealed class UserRepository : IUserRepository
{
    private readonly DevMeshDbContext _db;
    public UserRepository(DevMeshDbContext db) => _db = db;

    public Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        _db.Users.FirstOrDefaultAsync(x => x.Id == id, ct);

    public Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default) =>
        _db.Users.FirstOrDefaultAsync(x => x.Email == normalizedEmail, ct);

    public Task<bool> ExistsByEmailAsync(string normalizedEmail, CancellationToken ct = default) =>
        _db.Users.AnyAsync(x => x.Email == normalizedEmail, ct);

    public Task AddAsync(User user, CancellationToken ct = default) =>
        _db.Users.AddAsync(user, ct).AsTask();

    public Task<RefreshToken?> GetActiveRefreshTokenAsync(string tokenHash, CancellationToken ct = default) =>
        _db.RefreshTokens.FirstOrDefaultAsync(x => x.TokenHash == tokenHash && x.RevokedAt == null, ct);

    public Task AddRefreshTokenAsync(RefreshToken token, CancellationToken ct = default) =>
        _db.RefreshTokens.AddAsync(token, ct).AsTask();

    public Task SaveChangesAsync(CancellationToken ct = default) => _db.SaveChangesAsync(ct);
}

public sealed class ProjectRepository : IProjectRepository
{
    private readonly DevMeshDbContext _db;
    public ProjectRepository(DevMeshDbContext db) => _db = db;

    public async Task<PagedResult<ProjectSummaryDto>> ListForUserAsync(
        Guid userId, string? search, int page, int pageSize, CancellationToken ct = default)
    {
        var query = _db.Projects.AsNoTracking().Where(p => p.UserId == userId);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(p => p.Name.Contains(term) || p.Description.Contains(term));
        }

        var totalCount = await query.CountAsync(ct);
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));

        var items = await query
            .OrderByDescending(p => p.UpdatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProjectSummaryDto(
                p.Id,
                p.UserId,
                p.User.FullName,
                p.Name,
                p.Description,
                p.Workflows.Count,
                p.ApiRequests.Count,
                p.Environments.Count,
                p.CreatedAt,
                p.UpdatedAt))
            .ToListAsync(ct);

        return new PagedResult<ProjectSummaryDto>(items, page, pageSize, totalCount, totalPages);
    }

    public Task<Project?> GetOwnedByIdAsync(Guid id, Guid userId, CancellationToken ct = default) =>
        _db.Projects.FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId, ct);

    public Task<ProjectSummaryDto?> GetSummaryByIdAsync(Guid id, Guid userId, CancellationToken ct = default) =>
        _db.Projects
            .AsNoTracking()
            .Where(p => p.Id == id && p.UserId == userId)
            .Select(p => new ProjectSummaryDto(
                p.Id,
                p.UserId,
                p.User.FullName,
                p.Name,
                p.Description,
                p.Workflows.Count,
                p.ApiRequests.Count,
                p.Environments.Count,
                p.CreatedAt,
                p.UpdatedAt))
            .FirstOrDefaultAsync(ct);

    public Task AddAsync(Project project, CancellationToken ct = default) =>
        _db.Projects.AddAsync(project, ct).AsTask();

    public void Remove(Project project) => _db.Projects.Remove(project);

    public Task SaveChangesAsync(CancellationToken ct = default) => _db.SaveChangesAsync(ct);
}
