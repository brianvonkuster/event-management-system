namespace EventManagement.WebApi.Registrations;

using EventManagement.WebApi.Data;

internal sealed record RegistrationResponse(Guid Id, string Name, string Email, DateTimeOffset RegisteredAt)
{
	public static RegistrationResponse From(Registration source) =>
		new(source.Id, source.Name, source.Email, source.RegisteredAt);
}
