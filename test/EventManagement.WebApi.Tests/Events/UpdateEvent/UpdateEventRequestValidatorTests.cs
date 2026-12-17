namespace EventManagement.WebApi.Tests.Events.UpdateEvent;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Events.UpdateEvent;
using Microsoft.Extensions.Time.Testing;

internal sealed class UpdateEventRequestValidatorTests
{
	private EventStore store = null!;

	[SetUp]
	public void SetUpStore()
	{
		this.store = new EventStore();
	}

	[Test]
	public void Validate_UnknownEvent_IsLeftToTheHandler()
	{
		// Act
		var messages = this.Validate(Guid.NewGuid());

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_LongestTitle_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, title: new string('a', 100));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_TitleTooLong_IsRefused()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, title: new string('a', 101));

		// Assert
		messages.Should().Equal("Use 100 characters or fewer.");
	}

	[TestCase(null)]
	[TestCase("")]
	[TestCase("   ")]
	public void Validate_NoTitle_IsRefused(string? title)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, title: title);

		// Assert
		messages.Should().Equal("Enter a title.");
	}

	[Test]
	public void Validate_NoDescription_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, description: null);

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_LongestDescription_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, description: new string('a', 2_000));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_DescriptionTooLong_IsRefused()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, description: new string('a', 2_001));

		// Assert
		messages.Should().Equal("Use 2,000 characters or fewer.");
	}

	[Test]
	public void Validate_ChangedDateOneSecondAhead_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent(startsAt: TestData.Now.AddDays(1)).Id;

		// Act
		var messages = this.Validate(eventId, startsAt: TestData.Now.AddSeconds(1));

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(0)]
	[TestCase(-1)]
	public void Validate_ChangedDateNotInFuture_IsRefused(int secondsFromNow)
	{
		// Arrange
		var eventId = this.store.AddEvent(startsAt: TestData.Now.AddDays(1)).Id;

		// Act
		var messages = this.Validate(eventId, startsAt: TestData.Now.AddSeconds(secondsFromNow));

		// Assert
		messages.Should().Equal("Choose a date and time in the future.");
	}

	[Test]
	public void Validate_PastEventWithSameDate_IsAccepted()
	{
		// Arrange
		var pastEvent = this.store.AddEvent(startsAt: TestData.Now.AddDays(-1));

		// Act
		var messages = this.Validate(pastEvent.Id, startsAt: TestData.Now.AddDays(-1));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_PastEventWithSameDateInAnotherTimeZone_IsAccepted()
	{
		// Arrange
		var pastEvent = this.store.AddEvent(startsAt: TestData.Now.AddDays(-1));
		var sameDateInChicago = TestData.Now.AddDays(-1).ToOffset(TimeSpan.FromHours(-5));

		// Act
		var messages = this.Validate(pastEvent.Id, startsAt: sameDateInChicago);

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_PastEventWithOtherPastDate_IsRefused()
	{
		// Arrange
		var pastEvent = this.store.AddEvent(startsAt: TestData.Now.AddDays(-1));

		// Act
		var messages = this.Validate(pastEvent.Id, startsAt: TestData.Now.AddDays(-2));

		// Assert
		messages.Should().Equal("Choose a date and time in the future.");
	}

	[TestCase(1)]
	[TestCase(100_000)]
	public void Validate_CapacityAtItsLimit_IsAccepted(int maxCapacity)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, maxCapacity: maxCapacity);

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(-1)]
	[TestCase(0)]
	[TestCase(100_001)]
	public void Validate_CapacityOutsideItsLimits_IsRefused(int maxCapacity)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, maxCapacity: maxCapacity);

		// Assert
		messages.Should().Equal("Enter a number from 1 to 100,000.");
	}

	[Test]
	public void Validate_CapacityEqualToRegistered_IsAccepted()
	{
		// Arrange
		var storedEvent = this.store.AddEvent(registeredCount: 3);

		// Act
		var messages = this.Validate(storedEvent.Id, maxCapacity: 3);

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(2, "Enter 3 or more, as that many people are registered.")]
	[TestCase(0, "Enter a number from 1 to 100,000.")]
	public void Validate_CapacityBelowRegistered_IsRefusedWithOneMessage(int maxCapacity, string expectedMessage)
	{
		// Arrange
		var storedEvent = this.store.AddEvent(registeredCount: 3);

		// Act
		var messages = this.Validate(storedEvent.Id, maxCapacity: maxCapacity);

		// Assert
		messages.Should().Equal(expectedMessage);
	}

	[Test]
	public void Validate_EveryFieldRefused_ReportsThemTogether()
	{
		// Arrange
		var storedEvent = this.store.AddEvent(registeredCount: 3);

		// Act
		var messages = this.Validate(storedEvent.Id, string.Empty, new string('a', 2_001), TestData.Now, 2);

		// Assert
		messages.Should().BeEquivalentTo(
			"Enter a title.",
			"Use 2,000 characters or fewer.",
			"Choose a date and time in the future.",
			"Enter 3 or more, as that many people are registered.");
	}

	// The title can be null here because it can be missing from the JSON
	private List<string> Validate(
		Guid eventId,
		string? title = "Product launch",
		string? description = "Doors open at six.",
		DateTimeOffset? startsAt = null,
		int maxCapacity = 10)
	{
		var validator = new UpdateEventRequestValidator(this.store, new FakeTimeProvider(TestData.Now));
		var body = new UpdateEventBody(title!, description, startsAt ?? TestData.Now.AddDays(1), maxCapacity);

		return [.. validator.Validate(new UpdateEventRequest(eventId, body)).Errors.Select(error => error.ErrorMessage)];
	}
}
