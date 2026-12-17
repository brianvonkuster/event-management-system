namespace EventManagement.WebApi.Tests;

using EventManagement.WebApi.Data;

internal static class TestData
{
	public static readonly DateTimeOffset Now = new(2030, 6, 15, 12, 0, 0, TimeSpan.Zero);

	// Adds an event that starts tomorrow, unless told otherwise, with that many people registered
	public static Event AddEvent(
		this EventStore store,
		DateTimeOffset? startsAt = null,
		int maxCapacity = 10,
		int registeredCount = 0)
	{
		var newEvent = new Event
		{
			Title = "Product launch",
			Description = "Doors open at six.",
			StartsAt = startsAt ?? Now.AddDays(1),
			MaxCapacity = maxCapacity,
		};
		for (var personNumber = 1; personNumber <= registeredCount; personNumber++)
		{
			newEvent.AddRegistration($"Person {personNumber}");
		}

		store.Events.Add(newEvent.Id, newEvent);

		return newEvent;
	}

	public static Registration AddRegistration(this Event target, string name, DateTimeOffset? registeredAt = null)
	{
		var email = $"{name.Replace(' ', '.')}@example.com";
		var registration = new Registration(Guid.NewGuid(), name, email, registeredAt ?? Now);
		target.RegistrationsByEmail.Add(email, registration);

		return registration;
	}

	// The JSON body for creating or updating an event
	public static object EventBody(
		string? title = "Team offsite",
		string? description = "Bring a coat.",
		DateTimeOffset? startsAt = null,
		int maxCapacity = 25) =>
		new { title, description, startsAt = startsAt ?? Now.AddDays(3), maxCapacity };
}
