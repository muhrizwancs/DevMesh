using DevMesh.Domain.Entities;
using DevMesh.Domain.Enums;

namespace DevMesh.Execution.Abstractions;

public sealed record NodeExecutionResult(
    ExecutionStatus Status,
    string OutputJson,
    string? ErrorMessage = null);

public sealed class WorkflowExecutionContext
{
    public required Guid WorkflowRunId { get; init; }
    public required Guid WorkflowId { get; init; }
    public required CancellationToken CancellationToken { get; init; }
    public Dictionary<Guid, string> NodeOutputs { get; } = new();
    public Dictionary<string, string> EnvironmentVariables { get; } = new();
}

public interface INodeHandler
{
    NodeType SupportedType { get; }
    Task<NodeExecutionResult> ExecuteAsync(
        WorkflowNode node,
        string inputJson,
        WorkflowExecutionContext context);
}

public interface IWorkflowEngine
{
    Task<WorkflowRun> ExecuteAsync(Guid workflowId, CancellationToken ct = default);
}
