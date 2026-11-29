Feature: What I do

  Scenario: Every Takeover is a card with its group and title
    Given I open "/what-i-do"
    Then every Takeover is dealt as a card
    And every card shows its group and its title
    And the cards belong to these groups:
      | System design      |
      | AI                 |
      | Frontend           |
      | Backend            |
      | Cloud & DevOps     |
      | R&D & teamwork     |

  Scenario: Hovering a card shows its back and leaving shows the front
    Given I open "/what-i-do"
    When I hover the first card
    Then the first card shows its back
    When I move the mouse away
    Then the first card shows its front

  Scenario: The pin holds a card and the unpin releases it
    Given I open "/what-i-do"
    And I hover the first card
    When I click "Pin" on the first card
    And I move the mouse away
    Then the first card shows its back
    And the first card is held
    When I hover the first card
    And I click "Unpin" on the first card
    And I move the mouse away
    Then the first card shows its front
    And the first card is not held

  Scenario: A mouse click on a card's front does not hold it
    Given I open "/what-i-do"
    When I click the first card with the mouse
    And I move the mouse away
    Then the first card shows its front
    And the first card is not held

  Scenario: Where a click has no pointer type, the last pointerdown tells a mouse from a finger
    Given I open "/what-i-do"
    When a mouse presses the first card's front and the click has no pointer type
    Then the first card is not held
    When a touch presses the first card's front and the click has no pointer type
    Then the first card is held

  Scenario: Safari (WebKit): a mouse click does not hold a card
    Given the visitor uses Safari with a mouse
    And I open "/what-i-do"
    When I click the first card with the mouse
    And I move the mouse away
    Then the first card shows its front
    And the first card is not held

  Scenario: Safari (WebKit): a tap holds a card
    Given the visitor uses Safari on a touch screen
    And I open "/what-i-do"
    When I tap the first card
    Then the first card shows its back
    And the first card is held
    When I tap "Unpin" on the first card
    Then the first card shows its front
    And the first card is not held

  Scenario: Tab and Enter hold a card, Escape releases it and the panel stays open
    Given I open "/what-i-do"
    When I tab to the first card
    And I press Enter
    Then the first card shows its back
    And the first card is held
    And the "Unpin" button of the first card has focus
    When I press Escape
    Then I am on "/what-i-do"
    And the first card shows its front
    And the first card is not held
    And the first card's front has focus

  Scenario: Escape with no held card closes the panel
    Given I open "/what-i-do"
    When I tab to the first card
    And I press Escape
    Then I am on "/explore"

  Scenario: On a touch screen "See details" shows and a tap holds a card
    Given the visitor uses a touch screen
    And I open "/what-i-do"
    Then the first card shows "See details"
    When I tap the first card
    Then the first card shows its back
    And the first card is held
    And the "Unpin" button of the first card is shown
    When I tap "Unpin" on the first card
    Then the first card shows its front
    And the first card is not held

  Scenario: On a desktop no card shows "See details"
    When I open "/what-i-do"
    Then the first card does not show "See details"

  Scenario: Shuffle changes the order and releases every held card
    Given I open "/what-i-do"
    And I hover the first card
    And I click "Pin" on the first card
    And I hover the second card
    And I click "Pin" on the second card
    And I move the mouse away
    And I note the order of the cards
    When I click the button "Shuffle"
    Then the cards are in another order
    And every Takeover is dealt as a card
    And no card is held
    And every card shows its front

  Scenario: Copy takeovers puts the agreed text on the clipboard
    Given the visitor lets the page use the clipboard
    And I open "/what-i-do"
    When I click the button "Shuffle"
    And I click the button "Copy takeovers"
    Then "Copied" is announced in the status region
    And the clipboard reads the Takeovers by group, in the groups' order:
      | System design      |
      | AI                 |
      | Frontend           |
      | Backend            |
      | Cloud & DevOps     |
      | R&D & teamwork     |

  Scenario: Explore's sublabel counts the cards of the What I do Panel
    Given I open "/explore"
    Then the sublabel of the Panel "What I do" counts the cards the Panel deals

  Scenario: Under reduced motion a card fades and nothing turns or moves
    Given I record the View Transitions
    And I open "/what-i-do"
    When I hover the first card
    Then the first card shows its back
    And no face of the first card is turned
    When I move the mouse away
    And I note the order of the cards
    And I click the button "Shuffle"
    Then no View Transition has played
    And the cards are in another order
    And every Takeover is dealt as a card

  Scenario: With motion a card turns
    Given the visitor accepts motion
    And I open "/what-i-do"
    When I hover the first card
    Then the first card shows its back
    And the first card's front is turned
