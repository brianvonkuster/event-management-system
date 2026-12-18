namespace EventManagement.WebApi.Tests.Registrations.RegisterAttendee;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Registrations.RegisterAttendee;
using Microsoft.Extensions.Time.Testing;

internal sealed class RegisterAttendeeRequestValidatorTests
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
	public void Validate_LongestName_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, name: new string('a', 100));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_LongestNameWithSpacesAround_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, name: $" {new string('a', 100)} ");

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_NameTooLong_IsRefused()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, name: new string('a', 101));

		// Assert
		messages.Should().Equal("Use 100 characters or fewer.");
	}

	[TestCase(null)]
	[TestCase("")]
	[TestCase("   ")]
	public void Validate_NoName_IsRefused(string? name)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, name: name);

		// Assert
		messages.Should().Equal("Enter a name.");
	}

	[Test]
	public void Validate_LongestEmail_IsAccepted()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, email: "@example.com".PadLeft(254, 'a'));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_EmailTooLong_IsRefused()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, email: "@example.com".PadLeft(255, 'a'));

		// Assert
		messages.Should().Equal("Use 254 characters or fewer.");
	}

	[TestCase(null)]
	[TestCase("")]
	[TestCase("   ")]
	public void Validate_NoEmail_IsRefused(string? email)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, email: email);

		// Assert
		messages.Should().Equal("Enter an email address.");
	}

	[TestCase("ada.example.com")]
	[TestCase("@example.com")]
	[TestCase("ada@")]
	[TestCase("ada@home@example.com")]
	[TestCase(" @example.com")]
	[TestCase("ada@ ")]
	public void Validate_EmailIsNotAnAddress_IsRefused(string email)
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, email: email);

		// Assert
		messages.Should().Equal("Enter a valid email address, such as name@example.com.");
	}

	[Test]
	public void Validate_NameAndEmailRefused_ReportsThemTogether()
	{
		// Arrange
		var eventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(eventId, string.Empty, string.Empty);

		// Assert
		messages.Should().BeEquivalentTo("Enter a name.", "Enter an email address.");
	}

	[Test]
	public void Validate_OneSecondBeforeStart_IsAccepted()
	{
		// Arrange
		var upcomingEvent = this.store.AddEvent(startsAt: TestData.Now.AddSeconds(1));

		// Act
		var messages = this.Validate(upcomingEvent.Id);

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(0)]
	[TestCase(-1)]
	public void Validate_EventHasStarted_IsRefused(int startsInSeconds)
	{
		// Arrange
		var startedEvent = this.store.AddEvent(startsAt: TestData.Now.AddSeconds(startsInSeconds));

		// Act
		var messages = this.Validate(startedEvent.Id);

		// Assert
		messages.Should().Equal("This event has already started.");
	}

	[Test]
	public void Validate_LastFreePlace_IsAccepted()
	{
		// Arrange
		var storedEvent = this.store.AddEvent(maxCapacity: 3, registeredCount: 2);

		// Act
		var messages = this.Validate(storedEvent.Id);

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_FullEvent_IsRefused()
	{
		// Arrange
		var fullEvent = this.store.AddEvent(maxCapacity: 3, registeredCount: 3);

		// Act
		var messages = this.Validate(fullEvent.Id);

		// Assert
		messages.Should().Equal("This event is full.");
	}

	[TestCase("Ada@example.com")]
	[TestCase("ADA@EXAMPLE.COM")]
	[TestCase("  ada@example.com ")]
	public void Validate_EmailAlreadyRegistered_IsRefused(string repeatedEmail)
	{
		// Arrange
		var storedEvent = this.store.AddEvent();
		storedEvent.AddRegistration("Ada");

		// Act
		var messages = this.Validate(storedEvent.Id, email: repeatedEmail);

		// Assert
		messages.Should().Equal("This person is already registered.");
	}

	[Test]
	public void Validate_EmailAlreadyRegisteredInFullEvent_IsNotToldItIsFull()
	{
		// Arrange
		var fullEvent = this.store.AddEvent(maxCapacity: 1);
		fullEvent.AddRegistration("Ada");

		// Act
		var messages = this.Validate(fullEvent.Id, email: "ada@example.com");

		// Assert
		messages.Should().Equal("This person is already registered.");
	}

	[Test]
	public void Validate_EmailRegisteredForAnotherEvent_IsAccepted()
	{
		// Arrange
		this.store.AddEvent().AddRegistration("Ada");
		var secondEventId = this.store.AddEvent().Id;

		// Act
		var messages = this.Validate(secondEventId, email: "ada@example.com");

		// Assert
		messages.Should().BeEmpty();
	}

	// The name and email can be null here because they can be missing from the JSON
	private List<string> Validate(
		Guid eventId,
		string? name = "New Person",
		string? email = "new.person@example.com")
	{
		var validator = new RegisterAttendeeRequestValidator(this.store, new FakeTimeProvider(TestData.Now));
		var request = new RegisterAttendeeRequest(eventId, new RegisterAttendeeBody(name!, email!));

		return [.. validator.Validate(request).Errors.Select(error => error.ErrorMessage)];
	}
}
