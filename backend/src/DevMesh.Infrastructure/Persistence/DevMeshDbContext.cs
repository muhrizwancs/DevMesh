using DevMesh.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DevMesh.Infrastructure.Persistence;

public sealed class DevMeshDbContext : DbContext
{
    public DevMeshDbContext(DbContextOptions<DevMeshDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<Domain.Entities.Environment> Environments => Set<Domain.Entities.Environment>();
    public DbSet<EnvironmentVariable> EnvironmentVariables => Set<EnvironmentVariable>();
    public DbSet<Workflow> Workflows => Set<Workflow>();
    public DbSet<WorkflowNode> WorkflowNodes => Set<WorkflowNode>();
    public DbSet<WorkflowConnection> WorkflowConnections => Set<WorkflowConnection>();
    public DbSet<WorkflowRun> WorkflowRuns => Set<WorkflowRun>();
    public DbSet<NodeExecution> NodeExecutions => Set<NodeExecution>();
    public DbSet<ApiRequest> ApiRequests => Set<ApiRequest>();
    public DbSet<MockEndpoint> MockEndpoints => Set<MockEndpoint>();
    public DbSet<ExecutionLog> ExecutionLogs => Set<ExecutionLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.FullName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Email).HasMaxLength(256).IsRequired();
            e.Property(x => x.PasswordHash).HasMaxLength(512).IsRequired();
        });

        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.HasOne(x => x.User).WithMany(u => u.RefreshTokens).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Project>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.UserId, x.Name });
            e.Property(x => x.Name).HasMaxLength(80).IsRequired();
            e.Property(x => x.Description).HasMaxLength(400);
            e.HasOne(x => x.User).WithMany(u => u.Projects).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Domain.Entities.Environment>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.ProjectId, x.Name }).IsUnique();
            e.Property(x => x.Name).HasMaxLength(60).IsRequired();
            e.HasOne(x => x.Project).WithMany(p => p.Environments).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<EnvironmentVariable>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.EnvironmentId, x.Key }).IsUnique();
            e.Property(x => x.Key).HasMaxLength(128).IsRequired();
            e.Property(x => x.EncryptedValue).IsRequired();
            e.HasOne(x => x.Environment).WithMany(env => env.Variables).HasForeignKey(x => x.EnvironmentId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Workflow>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.ProjectId, x.Status });
            e.Property(x => x.Name).HasMaxLength(120).IsRequired();
            e.HasOne(x => x.Project).WithMany(p => p.Workflows).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WorkflowNode>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.WorkflowId);
            e.HasOne(x => x.Workflow).WithMany(w => w.Nodes).HasForeignKey(x => x.WorkflowId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WorkflowConnection>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Workflow).WithMany(w => w.Connections).HasForeignKey(x => x.WorkflowId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.SourceNode).WithMany().HasForeignKey(x => x.SourceNodeId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne(x => x.TargetNode).WithMany().HasForeignKey(x => x.TargetNodeId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<WorkflowRun>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.WorkflowId, x.StartedAt });
            e.HasOne(x => x.Workflow).WithMany(w => w.Runs).HasForeignKey(x => x.WorkflowId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<NodeExecution>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.WorkflowRunId);
            e.HasOne(x => x.WorkflowRun).WithMany(r => r.NodeExecutions).HasForeignKey(x => x.WorkflowRunId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.WorkflowNode).WithMany().HasForeignKey(x => x.WorkflowNodeId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ApiRequest>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.ProjectId);
            e.Property(x => x.Name).HasMaxLength(120).IsRequired();
            e.Property(x => x.Method).HasMaxLength(10).IsRequired();
            e.HasOne(x => x.Project).WithMany(p => p.ApiRequests).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<MockEndpoint>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.ProjectId, x.Method, x.Route }).IsUnique();
            e.Property(x => x.Method).HasMaxLength(10).IsRequired();
            e.Property(x => x.Route).HasMaxLength(256).IsRequired();
            e.HasOne(x => x.Project).WithMany(p => p.MockEndpoints).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ExecutionLog>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.WorkflowRunId, x.CreatedAt });
            e.HasOne(x => x.WorkflowRun).WithMany(r => r.Logs).HasForeignKey(x => x.WorkflowRunId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.WorkflowNode).WithMany().HasForeignKey(x => x.WorkflowNodeId).OnDelete(DeleteBehavior.NoAction);
        });
    }
}
