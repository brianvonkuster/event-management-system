namespace EventManagement.WebApi.Registrations;

using EventManagement.WebApi.Data;

/// <summary>One person's place at one event.</summary>
/// <param name="Id">The registration's id, for removing it.</param>
/// <param name="Name" example="Ada Lovelace">The person's name.</param>
/// <param name="Email" example="ada@example.com">The person's email address.</param>
/// <param name="RegisteredAt" example="2035-05-01T09:30:00Z">When they registered, in UTC.</param>
internal sealed record RegistrationResponse(Guid Id, string Name, string Email, DateTimeOffset RegisteredAt)
{
	public static RegistrationResponse From(Registration source) =>
		new(source.Id, source.Name, source.Email, source.RegisteredAt);
}
