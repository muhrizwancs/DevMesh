using System.Security.Claims;
using DevMesh.Application.Common;
using DevMesh.Application.DTOs;
using DevMesh.Application.Interfaces;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DevMesh.API.Controllers;

[ApiController]
[Authorize]
[Route("api/projects")]
public sealed class ProjectsController : ControllerBase
{
    private readonly IProjectService _projects;

    public ProjectsController(IProjectService projects) => _projects = projects;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ProjectSummaryDto>>>> List(
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await _projects.ListAsync(GetUserId(), search, page, pageSize, ct);
        return Ok(ApiResponse<PagedResult<ProjectSummaryDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ProjectSummaryDto>>> GetById(Guid id, CancellationToken ct)
    {
        var result = await _projects.GetByIdAsync(id, GetUserId(), ct);
        return Ok(ApiResponse<ProjectSummaryDto>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<ProjectSummaryDto>>> Create(
        [FromBody] CreateProjectRequest request,
        [FromServices] IValidator<CreateProjectRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid)
            throw new AppException("Validation failed.", 400, validation.Errors.Select(e => e.ErrorMessage).ToList());

        var result = await _projects.CreateAsync(GetUserId(), request, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<ProjectSummaryDto>.Ok(result, "Project created."));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ProjectSummaryDto>>> Update(
        Guid id,
        [FromBody] UpdateProjectRequest request,
        [FromServices] IValidator<UpdateProjectRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid)
            throw new AppException("Validation failed.", 400, validation.Errors.Select(e => e.ErrorMessage).ToList());

        var result = await _projects.UpdateAsync(id, GetUserId(), request, ct);
        return Ok(ApiResponse<ProjectSummaryDto>.Ok(result, "Project updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _projects.DeleteAsync(id, GetUserId(), ct);
        return NoContent();
    }

    private Guid GetUserId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(claim, out var userId)
            ? userId
            : throw new AppException("Authenticated user identifier is missing.", 401);
    }
}
