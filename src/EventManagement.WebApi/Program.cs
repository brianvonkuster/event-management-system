using EventManagement.WebApi.Data;
using EventManagement.WebApi.Events;
using EventManagement.WebApi.Registrations;
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();

// Development throws on an unreadable body by default, which would turn a 400 into a 500
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);

builder.Services.AddHealthChecks();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<EventStore>();
builder.Services.AddValidatorsFromAssemblyContaining<Program>(ServiceLifetime.Singleton, includeInternalTypes: true);

var app = builder.Build();

// Errors and empty 4xx responses are returned as problem details
app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
	app.UseSwagger();
	app.UseSwaggerUI();
}

app.MapHealthChecks("/health");

var api = app.MapGroup("/api").AddEndpointFilter<ExclusiveStoreFilter>();
api.MapEventEndpoints();
api.MapRegistrationEndpoints();

app.Run();
