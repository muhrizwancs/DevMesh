namespace DevMesh.Application.DTOs;

public sealed record RegisterRequest(string FullName, string Email, string Password);
public sealed record LoginRequest(string Email, string Password);
public sealed record RefreshTokenRequest(string RefreshToken);
public sealed record LogoutRequest(string RefreshToken);

public sealed record UserProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string Role,
    DateTime CreatedAt);

public sealed record AuthResponseDto(
    string AccessToken,
    string RefreshToken,
    DateTime ExpiresAt,
    UserProfileDto User);

public sealed record CreateProjectRequest(string Name, string? Description);
public sealed record UpdateProjectRequest(string Name, string? Description);

public sealed record ProjectSummaryDto(
    Guid Id,
    Guid UserId,
    string OwnerName,
    string Name,
    string Description,
    int WorkflowCount,
    int ApiRequestCount,
    int EnvironmentCount,
    DateTime CreatedAt,
    DateTime UpdatedAt);
