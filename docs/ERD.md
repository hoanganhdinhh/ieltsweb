# ERD - IELTS Engine

Sơ đồ dưới đây mô tả **logical data model** hiện đang được sử dụng bởi
Firebase Authentication, Cloud Firestore và Firebase Storage.

> Firestore không áp dụng foreign key constraint. Các quan hệ `USERS` -
> `TRANSACTIONS`, `RESULTS`, `CHATS` và `WRITING_HISTORY` được liên kết logic
> bằng `userId` hoặc bằng document ID. `questions`, `passages` và
> `listening.questions` hiện được lưu dạng mảng bên trong document bài thi.

```mermaid
erDiagram
    USERS {
        string uid PK "Firebase Auth UID / document ID"
        string email
        string fullName
        string role "free | premium | admin"
        string plan
        boolean verified
        timestamp createdAt
        timestamp premiumAt
    }

    OTP_VERIFICATIONS {
        string uid PK "document ID = users.uid"
        string email
        string otp
        timestamp expiresAt
        boolean verified
    }

    SUBSCRIPTIONS {
        string userId PK "document ID = users.uid"
        string userEmail
        string plan
        string status
        number amount
        timestamp currentPeriodEnd
        string transactionId
        timestamp updatedAt
    }

    TRANSACTIONS {
        string transactionId PK
        string userId FK
        string userEmail
        string plan
        string planName
        number amount
        string paymentMethod
        string type
        string status
        timestamp createdAt
        timestamp paidAt
        timestamp rejectedAt
    }

    WRITING_HISTORY {
        string historyId PK
        string userId FK
        string submissionData "score, feedback and essay fields"
        timestamp createdAt
    }

    CHATS {
        string userId PK "document ID; can also represent guest ID"
        string userName
        boolean isGuest
        timestamp updatedAt
    }

    CHAT_MESSAGES {
        string messageId PK
        string chatUserId FK
        string text
        string senderRole "user | admin"
        string senderName
        boolean recalled
        timestamp createdAt
        timestamp recalledAt
    }

    WRITING_TOPICS {
        string topicId PK
        string taskType
        string title
        string prompt
        string category
        timestamp createdAt
        timestamp updatedAt
    }

    LISTENING_TESTS {
        string testId PK
        string title
        string audioUrl
        array questions "id, type, questionText, correctAnswer"
    }

    LISTENING_RESULTS {
        string resultId PK
        string userId FK
        string testId FK
        map answers
        string score
        timestamp submittedAt
    }

    READING_TESTS {
        string testId PK
        string title
        array passages
        array questions "id, type, questionText, options, correctAnswer"
    }

    READING_RESULTS {
        string resultId PK
        string userId FK
        string testId FK
        map answers
        string score
        timestamp submittedAt
    }

    SPEAKING_RESULTS {
        string resultId PK
        string userId FK
        string topicId "currently hard-coded topic ID"
        string audioUrl
        timestamp submittedAt
    }

    GAME_QUESTIONS {
        string questionId PK
        number gameId
        string prompt
        string statement
        string answer
        array options
        string explanation
        timestamp createdAt
        timestamp updatedAt
    }

    LEADERBOARD {
        string leaderboardId PK
        string userId FK
        string username
        number score
        timestamp createdAt
    }

    COLLOCATION_TETRIS {
        string itemId PK
        map gameData
    }

    USERS ||--o| OTP_VERIFICATIONS : verifies
    USERS ||--o| SUBSCRIPTIONS : owns
    USERS ||--o{ TRANSACTIONS : creates
    USERS ||--o{ WRITING_HISTORY : submits
    USERS ||--o| CHATS : has
    CHATS ||--o{ CHAT_MESSAGES : contains
    USERS ||--o{ LISTENING_RESULTS : receives
    LISTENING_TESTS ||--o{ LISTENING_RESULTS : attempts
    USERS ||--o{ READING_RESULTS : receives
    READING_TESTS ||--o{ READING_RESULTS : attempts
    USERS ||--o{ SPEAKING_RESULTS : submits
    USERS ||--o{ LEADERBOARD : earns
```

## Firestore paths

| Entity | Firestore path |
| --- | --- |
| `USERS` | `users/{uid}` |
| `OTP_VERIFICATIONS` | `otp_verifications/{uid}` |
| `SUBSCRIPTIONS` | `subscriptions/{uid}` |
| `TRANSACTIONS` | `transactions/{transactionId}` |
| `WRITING_HISTORY` | `users/{uid}/writingHistory/{historyId}` |
| `CHATS` | `chats/{uid}` |
| `CHAT_MESSAGES` | `chats/{uid}/messages/{messageId}` |
| `WRITING_TOPICS` | `writingTopics/{topicId}` |
| `LISTENING_TESTS` | `listening_tests/{testId}` |
| `LISTENING_RESULTS` | `listening_results/{resultId}` |
| `READING_TESTS` | `IeltsReading/{testId}` |
| `READING_RESULTS` | `results/{resultId}` |
| `SPEAKING_RESULTS` | `speaking_results/{resultId}` |
| `GAME_QUESTIONS` | `questions/{questionId}` hoặc `gameQuestions/{questionId}` |
| `LEADERBOARD` | `leaderboard/{leaderboardId}` |
| `COLLOCATION_TETRIS` | `collocationTetris/{itemId}` |

## External services

- **Firebase Authentication**: identity, email/password, Google and Apple
  providers. `USERS.uid` references the Firebase Auth user.
- **Firebase Storage**: speaking recordings are stored under
  `speaking_records/{fileId}.wav`; the resulting URL is saved in
  `SPEAKING_RESULTS.audioUrl`. Listening audio is stored under
  `listening_audio/` when uploaded by an admin.
- **Mailjet**: sends OTP email through `server/index.js`; it does not persist
  application entities in Firestore.

## Implementation references

- User, transaction and subscription writes:
  [`src/context/DbContext.jsx`](../src/context/DbContext.jsx)
- Writing history:
  [`src/context/WritingHistoryContext.jsx`](../src/context/WritingHistoryContext.jsx)
- Chat and message documents:
  [`src/components/FloatingChat.jsx`](../src/components/FloatingChat.jsx)
  and [`src/pages/admin/AdminManageChats.jsx`](../src/pages/admin/AdminManageChats.jsx)
- IELTS tests and results:
  [`src/pages/admin/AdminListening.jsx`](../src/pages/admin/AdminListening.jsx),
  [`src/pages/admin/AdminReading.jsx`](../src/pages/admin/AdminReading.jsx),
  [`src/pages/user/IeltsListening.jsx`](../src/pages/user/IeltsListening.jsx),
  and [`src/pages/user/IeltsReading.jsx`](../src/pages/user/IeltsReading.jsx)
