namespace EventManagement.WebApi.Registrations.RegisterAttendee;

/// <summary>The person to register.</summary>
/// <param name="Name" example="Ada Lovelace">The person's name.</param>
/// <param name="Email" example="ada@example.com">Identifies the person, who can register once for each event.</param>
internal sealed record RegisterAttendeeBody(string Name, string Email);
