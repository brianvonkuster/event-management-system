namespace EventManagement.WebApi.Tests.Events.CreateEvent;

using EventManagement.WebApi.Events.CreateEvent;
using Microsoft.Extensions.Time.Testing;

internal sealed class CreateEventRequestValidatorTests
{
	[Test]
	public void Validate_LongestTitle_IsAccepted()
	{
		// Act
		var messages = Validate(title: new string('a', 100));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_TitleTooLong_IsRefused()
	{
		// Act
		var messages = Validate(title: new string('a', 101));

		// Assert
		messages.Should().Equal("Use 100 characters or fewer.");
	}

	[TestCase(null)]
	[TestCase("")]
	[TestCase("   ")]
	public void Validate_NoTitle_IsRefused(string? title)
	{
		// Act
		var messages = Validate(title: title);

		// Assert
		messages.Should().Equal("Enter a title.");
	}

	[Test]
	public void Validate_NoDescription_IsAccepted()
	{
		// Act
		var messages = Validate(description: null);

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_LongestDescription_IsAccepted()
	{
		// Act
		var messages = Validate(description: new string('a', 2_000));

		// Assert
		messages.Should().BeEmpty();
	}

	[Test]
	public void Validate_DescriptionTooLong_IsRefused()
	{
		// Act
		var messages = Validate(description: new string('a', 2_001));

		// Assert
		messages.Should().Equal("Use 2,000 characters or fewer.");
	}

	[Test]
	public void Validate_OneSecondAhead_IsAccepted()
	{
		// Act
		var messages = Validate(startsAt: TestData.Now.AddSeconds(1));

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(0)]
	[TestCase(-1)]
	public void Validate_DateNotInFuture_IsRefused(int secondsFromNow)
	{
		// Act
		var messages = Validate(startsAt: TestData.Now.AddSeconds(secondsFromNow));

		// Assert
		messages.Should().Equal("Choose a date and time in the future.");
	}

	[Test]
	public void Validate_PastDateThatReadsLaterInAnotherTimeZone_IsRefused()
	{
		// Arrange
		var oneHourAgoInKarachi = TestData.Now.AddHours(-1).ToOffset(TimeSpan.FromHours(5));

		// Act
		var messages = Validate(startsAt: oneHourAgoInKarachi);

		// Assert
		messages.Should().Equal("Choose a date and time in the future.");
	}

	[TestCase(1)]
	[TestCase(100_000)]
	public void Validate_CapacityAtItsLimit_IsAccepted(int maxCapacity)
	{
		// Act
		var messages = Validate(maxCapacity: maxCapacity);

		// Assert
		messages.Should().BeEmpty();
	}

	[TestCase(-1)]
	[TestCase(0)]
	[TestCase(100_001)]
	public void Validate_CapacityOutsideItsLimits_IsRefused(int maxCapacity)
	{
		// Act
		var messages = Validate(maxCapacity: maxCapacity);

		// Assert
		messages.Should().Equal("Enter a number from 1 to 100,000.");
	}

	[Test]
	public void Validate_EveryFieldRefused_ReportsThemTogether()
	{
		// Act
		var messages = Validate(string.Empty, new string('a', 2_001), TestData.Now, 0);

		// Assert
		messages.Should().BeEquivalentTo(
			"Enter a title.",
			"Use 2,000 characters or fewer.",
			"Choose a date and time in the future.",
			"Enter a number from 1 to 100,000.");
	}

	// The title can be null here because it can be missing from the JSON
	private static List<string> Validate(
		string? title = "Product launch",
		string? description = "Doors open at six.",
		DateTimeOffset? startsAt = null,
		int maxCapacity = 10)
	{
		var validator = new CreateEventRequestValidator(new FakeTimeProvider(TestData.Now));
		var request = new CreateEventRequest(title!, description, startsAt ?? TestData.Now.AddDays(1), maxCapacity);

		return [.. validator.Validate(request).Errors.Select(error => error.ErrorMessage)];
	}
}
