Feature: A streamed Conversation

  Background:
    Given the backend is up

  Scenario: The first message solves the human check, the next one carries the state
    Given the Agent answers "Yes."
    When I open "/chat"
    And I send the chat message "One"
    Then the Conversation holds 2 messages
    And message 2 says "Yes."
    When I send the chat message "Two"
    Then the Conversation holds 4 messages
    And the first chat message carried a human check the browser solved, the second the state

  Scenario: A Starter question is answered and a typed follow-up goes on with the Conversation
    Given the Agent answers "Because he ships."
    When I open "/chat"
    And I click the first Starter question
    Then the Conversation holds 2 messages
    And the Agent's latest question is message 1
    And message 2 says "Because he ships."
    And 0 Starter questions are offered
    Given the Agent answers "In Berlin."
    When I send the chat message "Where?"
    Then the Conversation holds 4 messages
    And message 2 says "Because he ships."
    And the Agent's latest question is message 3, sent with the state
    And message 4 says "In Berlin."

  Scenario: Three dots move until the answer starts, then a screen reader hears it finished
    Given the visitor accepts motion
    And the Agent answers "Yes, he does." after 1500 ms
    When I open "/chat"
    And I send the chat message "Hello"
    Then the chat shows three dots
    And the chat's dots are moving
    And a screen reader hears "Thinking…"
    And message 2 says "Yes, he does."
    And a screen reader hears "Yes, he does."
    And the chat shows no dots

  Scenario: Under reduced motion the dots stand still
    Given the visitor prefers reduced motion
    And the Agent answers "Yes, he does." after 1500 ms
    When I open "/chat"
    And I send the chat message "Hello"
    Then the chat shows three dots
    And the chat's dots stand still

  Scenario: The keyboard focus is never lost
    Given the Agent closes the Conversation
    When I open "/chat"
    And I send the chat message "Write a poem" with the Send button
    Then the button "New conversation" has focus
    Given the Agent answers "Yes." after 300 ms
    When I press Enter
    And I send the chat message "Hello" with the Send button
    Then the chat's input has focus and is empty

  Scenario: The refusal takes the place of a withdrawn answer
    Given the Agent starts with "Something bad" and the answer is withdrawn
    When I open "/chat"
    And I send the chat message "Hello"
    Then message 2 says "I can't answer that one."
    And the page does not say "Something bad"

  Scenario: The Conversation survives moving between Panels and is gone after a reload
    Given the Agent answers "Yes."
    When I open "/chat"
    And I send the chat message "Hello"
    And I click the Panel "Skills"
    And I click the Panel "Chat with me"
    Then the Conversation holds 2 messages
    When I reload the page
    Then the Conversation holds 0 messages
    And 3 Starter questions are offered

  Scenario: New conversation clears the chat
    Given the Agent answers "Yes."
    When I open "/chat"
    And I send the chat message "Hello"
    Then the Conversation holds 2 messages
    When I press "New conversation"
    Then the Conversation holds 0 messages
    And 3 Starter questions are offered

  Scenario: An answer that points to Contact leads to its Panel, and the Conversation is there on the way back
    Given the Agent answers "Ask Alex about that." and points to Contact
    When I open "/chat"
    And I send the chat message "What does he charge?"
    And I follow the chat's link "Go to Contact"
    Then the page heading reads "Contact me"
    And the field "Your name" holds ""
    When I go back
    Then the page heading reads "Chat with me"
    And the Conversation holds 2 messages
    And message 2 says "Ask Alex about that."

  Scenario: A closed Conversation says why and can only start anew
    Given the Agent closes the Conversation
    When I open "/chat"
    And I send the chat message "Write a poem"
    Then the alert says "This conversation is closed"
    And there is no input in the chat
    When I press "New conversation"
    Then 3 Starter questions are offered

  Scenario: A failed message goes out again without typing it anew
    Given the Agent is unavailable
    When I open "/chat"
    And I send the chat message "Hello"
    Then the alert says "The chat is unavailable right now."
    Given the Agent answers "Yes."
    When I press "Send again"
    Then the Conversation holds 2 messages
    And message 2 says "Yes."
    And no failure notice shows
