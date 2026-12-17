namespace EventManagement.WebApi.Data;

/// <summary>Events that show every state an event can be in, so the app can be tried without setting it up first.</summary>
internal static class SampleData
{
	private static readonly string[] People =
	[
		"Maya Patel",
		"Tom Becker",
		"Aisha Khan",
		"Lucas Moreau",
		"Sofia Rossi",
		"Daniel Okafor",
		"Hannah Lee",
		"Oscar Nilsson",
		"Priya Sharma",
		"Elena Petrova",
		"Marcus Green",
	];

	// Straight into the store, as the API would refuse an event in the past
	public static void Load(EventStore store, TimeProvider timeProvider)
	{
		var today = new DateTimeOffset(timeProvider.GetUtcNow().Date, TimeSpan.Zero);

		AddEvent("Volunteer orientation", "Meet the team and find out how you can help.", daysAway: -14, capacity: 20, registered: 8);
		AddEvent("Sourdough baking workshop", "Learn to keep a starter alive, and take a loaf home.", daysAway: 3, capacity: 8, registered: 8);
		AddEvent("Board game night", "Bring a favorite game, or try one of ours.", daysAway: 7, capacity: 12, registered: 11);
		AddEvent("Introduction to pottery", "No experience needed. Wear something that can get dirty.", daysAway: 15, capacity: 10, registered: 4);
		AddEvent("Neighborhood clean-up", string.Empty, daysAway: 30, capacity: 50, registered: 0);

		void AddEvent(string title, string description, int daysAway, int capacity, int registered)
		{
			var sampleEvent = new Event
			{
				Title = title,
				Description = description,
				StartsAt = today.AddDays(daysAway).AddHours(18),
				MaxCapacity = capacity,
			};

			foreach (var (personIndex, name) in People.Take(registered).Index())
			{
				var email = $"{name.Replace(' ', '.').ToLowerInvariant()}@example.com";
				var registeredAt = today.AddDays(-30).AddHours(personIndex);
				sampleEvent.RegistrationsByEmail.Add(email, new Registration(Guid.NewGuid(), name, email, registeredAt));
			}

			store.Events.Add(sampleEvent.Id, sampleEvent);
		}
	}
}
