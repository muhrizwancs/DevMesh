using DevMesh.Domain.Enums;

namespace DevMesh.Domain.Entities;

public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class User : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Developer;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Project> Projects { get; set; } = new List<Project>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}

public sealed class RefreshToken : BaseEntity
{
    public Guid UserId { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }

    public User User { get; set; } = null!;
}

public sealed class Project : BaseEntity
{
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public ICollection<Environment> Environments { get; set; } = new List<Environment>();
    public ICollection<Workflow> Workflows { get; set; } = new List<Workflow>();
    public ICollection<ApiRequest> ApiRequests { get; set; } = new List<ApiRequest>();
    public ICollection<MockEndpoint> MockEndpoints { get; set; } = new List<MockEndpoint>();
}

public sealed class Environment : BaseEntity
{
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;

    public Project Project { get; set; } = null!;
    public ICollection<EnvironmentVariable> Variables { get; set; } = new List<EnvironmentVariable>();
}

public sealed class EnvironmentVariable : BaseEntity
{
    public Guid EnvironmentId { get; set; }
    public string Key { get; set; } = string.Empty;
    public string EncryptedValue { get; set; } = string.Empty;
    public bool IsSecret { get; set; }

    public Environment Environment { get; set; } = null!;
}

public sealed class Workflow : BaseEntity
{
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public WorkflowStatus Status { get; set; } = WorkflowStatus.Draft;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Project Project { get; set; } = null!;
    public ICollection<WorkflowNode> Nodes { get; set; } = new List<WorkflowNode>();
    public ICollection<WorkflowConnection> Connections { get; set; } = new List<WorkflowConnection>();
    public ICollection<WorkflowRun> Runs { get; set; } = new List<WorkflowRun>();
}

public sealed class WorkflowNode : BaseEntity
{
    public Guid WorkflowId { get; set; }
    public NodeType NodeType { get; set; }
    public string ConfigurationJson { get; set; } = "{}";
    public double PositionX { get; set; }
    public double PositionY { get; set; }

    public Workflow Workflow { get; set; } = null!;
}

public sealed class WorkflowConnection : BaseEntity
{
    public Guid WorkflowId { get; set; }
    public Guid SourceNodeId { get; set; }
    public Guid TargetNodeId { get; set; }
    public string? SourceHandle { get; set; }
    public string? TargetHandle { get; set; }

    public Workflow Workflow { get; set; } = null!;
    public WorkflowNode SourceNode { get; set; } = null!;
    public WorkflowNode TargetNode { get; set; } = null!;
}

public sealed class WorkflowRun : BaseEntity
{
    public Guid WorkflowId { get; set; }
    public ExecutionStatus Status { get; set; } = ExecutionStatus.Pending;
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public string? ErrorMessage { get; set; }

    public Workflow Workflow { get; set; } = null!;
    public ICollection<NodeExecution> NodeExecutions { get; set; } = new List<NodeExecution>();
    public ICollection<ExecutionLog> Logs { get; set; } = new List<ExecutionLog>();
}

public sealed class NodeExecution : BaseEntity
{
    public Guid WorkflowRunId { get; set; }
    public Guid WorkflowNodeId { get; set; }
    public ExecutionStatus Status { get; set; } = ExecutionStatus.Pending;
    public string? InputJson { get; set; }
    public string? OutputJson { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }

    public WorkflowRun WorkflowRun { get; set; } = null!;
    public WorkflowNode WorkflowNode { get; set; } = null!;
}

public sealed class ApiRequest : BaseEntity
{
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Method { get; set; } = "GET";
    public string Url { get; set; } = string.Empty;
    public string HeadersJson { get; set; } = "{}";
    public string QueryParametersJson { get; set; } = "{}";
    public string? Body { get; set; }

    public Project Project { get; set; } = null!;
}

public sealed class MockEndpoint : BaseEntity
{
    public Guid ProjectId { get; set; }
    public string Method { get; set; } = "GET";
    public string Route { get; set; } = string.Empty;
    public int ResponseStatus { get; set; } = 200;
    public string ResponseBody { get; set; } = "{}";
    public bool IsActive { get; set; } = true;

    public Project Project { get; set; } = null!;
}

public sealed class ExecutionLog : BaseEntity
{
    public Guid WorkflowRunId { get; set; }
    public Guid? WorkflowNodeId { get; set; }
    public ExecutionLogLevel Level { get; set; } = ExecutionLogLevel.Info;
    public string Message { get; set; } = string.Empty;

    public WorkflowRun WorkflowRun { get; set; } = null!;
    public WorkflowNode? WorkflowNode { get; set; }
}
