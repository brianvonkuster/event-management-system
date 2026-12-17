using EventManagement.WebApi.Data;
using EventManagement.WebApi.Events;
using EventManagement.WebApi.Registrations;
using FluentValidation;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();

// Development throws on an unreadable body by default, which would turn a 400 into a 500
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);

builder.Services.AddHealthChecks();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
	options.SwaggerDoc("v1", new OpenApiInfo { Title = "Event Management API", Version = "v1" });

	// Descriptions, and the examples that "Try it out" starts from, are doc comments
	options.IncludeXmlComments(typeof(Program).Assembly);
	options.SupportNonNullableReferenceTypes();
});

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
	app.UseSwaggerUI(options => options.SwaggerEndpoint("v1/swagger.json", "Event Management API"));
}

if (app.Configuration.GetValue<bool>("LoadSampleData"))
{
	SampleData.Load(app.Services.GetRequiredService<EventStore>(), app.Services.GetRequiredService<TimeProvider>());
}

app.MapHealthChecks("/health");

var api = app.MapGroup("/api").AddEndpointFilter<ExclusiveStoreFilter>();
api.MapEventEndpoints();
api.MapRegistrationEndpoints();

app.Run();
