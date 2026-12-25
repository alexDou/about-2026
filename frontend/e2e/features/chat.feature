Feature: Chat Panel layout

  Scenario Outline: The chat fills the Panel in one column, with the input at the window's bottom
    Given the window is <width> by <height>
    And the backend is up
    When I open "/chat"
    Then the chat stands on the light surface, with dark text
    And the chat's input stands in the lower half of the window, in view
    And the page is no wider than the window

    Examples:
      | width | height |
      | 1280  | 800    |
      | 390   | 844    |

  Scenario: On a desktop the chat is centred in its Panel
    Given the window is 1280 by 800
    And the backend is up
    When I open "/chat"
    Then the chat is centred under the page heading

  Scenario: On a phone the chat is as wide as the window
    Given the window is 390 by 844
    And the backend is up
    When I open "/chat"
    Then the chat is as wide as the window

  Scenario: The greeting is the page's subtitle and three Starter questions stand under the input
    Given the backend is up
    When I open "/chat"
    Then the greeting "Hi, I'm Alex's AI agent." stands between the page heading and the chat
    And the Conversation holds 0 messages
    And 3 Starter questions are offered
    And the Starter questions stand under the chat's input, in view

  Scenario: A clicked Starter question is sent and the questions disappear
    Given the backend is up
    When I open "/chat"
    And I click the first Starter question
    Then the Conversation holds 1 message
    And message 1 stands at the chat's right
    And 0 Starter questions are offered
    And the chat's input has focus and is empty

  Scenario Outline: The Starter questions have separators on a desktop, and a line each on a phone
    Given the window is <width> by <height>
    And the backend is up
    When I open "/chat"
    Then <count> separators show between the Starter questions

    Examples:
      | width | height | count |
      | 1280  | 800    | 2     |
      | 390   | 844    | 0     |

  Scenario: On a phone each Starter question stands on its own line
    Given the window is 390 by 844
    And the backend is up
    When I open "/chat"
    Then each Starter question stands under the one before

  Scenario: The chat works by keyboard alone: Tab to the input, Shift+Enter for a line, Enter to send
    Given the backend is up
    When I open "/chat"
    And I press Tab until the chat's input has focus
    And I type "One", a new line and "Two" into the chat
    Then the Conversation holds 0 messages
    When I press Enter
    Then the Conversation holds 1 message
    And message 1 shows two lines
    And the chat's input has focus and is empty

  Scenario Outline: The input stays in view while a long Conversation scrolls
    Given the window is <width> by <height>
    And the backend is up
    And the Agent answers "Yes."
    When I open "/chat"
    And I send 20 chat messages
    Then the page is taller than the window
    And the chat's input stays in view while the Conversation scrolls

    Examples:
      | width | height |
      | 1280  | 800    |
      | 390   | 844    |

  Scenario Outline: A sent message and its long answer come into view in a long Conversation
    Given the window is <width> by <height>
    And the backend is up
    And the Agent answers "Yes."
    When I open "/chat"
    And I send 10 chat messages
    And the Agent now answers with 30 lines after 300 ms
    And I scroll to the top of the page
    And I send the chat message "And then?"
    Then message 21 stands in view above the chat's input
    And the end of message 22 stands in view above the chat's input

    Examples:
      | width | height |
      | 1280  | 800    |
      | 390   | 844    |

  Scenario: The counter shows near the limit and the input takes no more than the limit
    Given the backend is up
    When I open "/chat"
    And I type 1010 characters into the chat
    Then the page says "1000 / 1000"

  Scenario: The offline note takes the chat's place
    Given the backend is unreachable
    When I open "/chat"
    Then the offline note is shown
    And there is no chat
