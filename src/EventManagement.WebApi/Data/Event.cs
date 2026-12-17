namespace EventManagement.WebApi.Data;

internal sealed class Event
{
	public Guid Id { get; } = Guid.NewGuid();

	public required string Title { get; set; }

	public required string Description { get; set; }

	public required DateTimeOffset StartsAt { get; set; }

	public required int MaxCapacity { get; set; }

	// The email identifies a person, whatever its casing
	public Dictionary<string, Registration> RegistrationsByEmail { get; } = new(StringComparer.OrdinalIgnoreCase);
}
