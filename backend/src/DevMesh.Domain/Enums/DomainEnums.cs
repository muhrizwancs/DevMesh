namespace DevMesh.Domain.Enums;

public enum UserRole
{
    Developer = 0,
    Admin = 1
}

public enum WorkflowStatus
{
    Draft = 0,
    Active = 1,
    Archived = 2
}

public enum ExecutionStatus
{
    Pending = 0,
    Running = 1,
    Completed = 2,
    Failed = 3,
    Cancelled = 4
}

public enum NodeType
{
    Trigger = 0,
    HttpRequest = 1,
    Condition = 2,
    DataTransformation = 3,
    Delay = 4,
    Logger = 5
}

public enum ExecutionLogLevel
{
    Info = 0,
    Warning = 1,
    Error = 2
}
