# Code0 AI Development Log

Use this file to record **3–5 genuine development activities** performed using the **Code0 VS Code Extension** during the build of ApplyTrack.

> **Important:** Only fill in entries after you have actually performed the task with Code0 in VS Code. Do not fabricate or pre-fill outcomes.

---

## Activity 1: Authentication Flow Analysis

- **Tool:** CodeZero VS Code Extension
- **AI Provider:** GitHub Copilot
- **Model:** Default
- **Agent:** Code-Zero
- **Date:** 18 December 2026
- **Files analyzed:**
  - `client/src/pages/LoginPage.jsx`
  - `client/src/context/AuthContext.jsx`
  - `client/src/services/authService.js`
  - `client/src/services/api.js`
  - `server/controllers/authController.js`
  - `server/middleware/authMiddleware.js`
  - `server/utils/token.js`
  - `server/models/User.js`
- **Activity:** Analyzed the complete authentication flow in ApplyTrack.
- **Prompt objective:** Understand login, JWT generation and verification, HTTP-only cookies, frontend authentication state, and protected routes.
- **Outcome:** CodeZero explained the authentication process using the actual project implementation, including frontend and backend responsibilities.
- **Files modified:** None.
- **Status:** Completed
- **Evidence:** Attach screenshot of the CodeZero interaction.

## Activity 2: Application CRUD Security and Ownership Analysis

- **Tool:** CodeZero VS Code Extension
- **AI Provider:** GitHub Copilot
- **Model:** Default
- **Agent:** Code-Zero
- **Date:** 18 December 2026
- **Files analyzed:**
  - `server/controllers/applicationController.js`
  - `server/models/Application.js`
  - `server/middleware/authMiddleware.js`
  - `server/routes/applicationRoutes.js`
  - `server/utils/validators.js`
- **Activity:** Reviewed application CRUD operations and backend security.
- **Prompt objective:** Understand how ApplyTrack prevents users from accessing, updating, or deleting applications belonging to other users.
- **Key findings:**
  1. Applications are associated with users through the `user` ObjectId reference.
  2. The `protect` middleware authenticates requests and sets `req.user`.
  3. GET, UPDATE, and DELETE queries include both the application ID and authenticated user ID.
  4. Input validation checks request data before database operations.
  5. An allowlist of editable fields prevents mass-assignment vulnerabilities.
  6. Returning 404 for non-owned applications avoids revealing whether another user's resource exists.
- **Outcome:** Understood user-level data isolation, ownership-based database queries, input validation, and mass-assignment protection.
- **Files modified:** None.
- **Status:** Completed
- **Evidence:** Attach screenshot of the CodeZero interaction.

## Activity 3: Mongoose Application Model Analysis

- **Tool:** CodeZero VS Code Extension
- **AI Provider:** GitHub Copilot
- **Model:** Default
- **Agent:** Code-Zero
- **Date:** 18 December 2026
- **Files analyzed:**
  - `server/models/Application.js`
  - `server/utils/validators.js`
  - `server/controllers/applicationController.js`
- **Activity:** Analyzed the Application Mongoose schema and its validation rules.
- **Prompt objective:** Understand schema structure, field types, enums, references, defaults, timestamps, indexes, and Mongoose validation.
- **Key findings:**
  1. The schema defines application fields, data types, and validation constraints.
  2. The User ObjectId reference associates each application with its owner.
  3. Enums restrict job types and application statuses.
  4. Defaults provide values for omitted optional fields.
  5. Timestamps automatically maintain creation and update dates.
  6. Compound indexes optimize common user-specific queries.
  7. Request validation and Mongoose validation provide two layers of data protection.
- **Outcome:** Understood how Mongoose schemas maintain data structure, consistency, and validation in a MERN application.
- **Files modified:** None.
- **Status:** Completed
- **Evidence:** Attach screenshot of the CodeZero interaction.

## Activity 4: React ApplicationForm Component Analysis

- **Tool:** CodeZero VS Code Extension
- **AI Provider:** GitHub Copilot
- **Model:** Default
- **Agent:** Code-Zero
- **Date:** 18 December 2026
- **Files analyzed:**
  - `client/src/components/ApplicationForm.jsx`
  - `client/src/pages/AddApplicationPage.jsx`
  - `client/src/pages/EditApplicationPage.jsx`
  - `client/src/utils/validators.js`
  - `client/src/services/applicationService.js`
- **Activity:** Analyzed the reusable React application form.
- **Prompt objective:** Understand component structure, controlled inputs, state management, create/edit modes, validation, API communication, and reusability.
- **Key findings:**
  1. ApplicationForm is a reusable component for creating and editing applications.
  2. useState manages form values and validation errors.
  3. Controlled inputs keep UI values synchronized with React state.
  4. useEffect updates form values when initial edit data changes.
  5. Client-side validation checks inputs before submission.
  6. Parent components handle API requests through applicationService.js.
  7. Reusing one form reduces duplicated code and simplifies maintenance.
- **Outcome:** Understood reusable React components, props, hooks, controlled forms, and separation of UI and API responsibilities.
- **Files modified:** None.
- **Status:** Completed
- **Evidence:** Attach screenshot of the CodeZero interaction.

## Activity 5: Centralized Error Handling Analysis

- **Tool:** CodeZero VS Code Extension
- **AI Provider:** GitHub Copilot
- **Model:** Default
- **Agent:** Code-Zero
- **Date:** 18 December 2026
- **Files analyzed:**
  - `server/utils/ApiError.js`
  - `server/utils/asyncHandler.js`
  - `server/middleware/errorMiddleware.js`
  - `server/app.js`
  - `server/controllers/applicationController.js`
- **Activity:** Analyzed centralized error handling in the Express backend.
- **Prompt objective:** Understand custom errors, asynchronous error handling, Express error middleware, HTTP status codes, and operational versus unexpected errors.
- **Key findings:**
  1. ApiError provides a consistent structure for expected API errors.
  2. asyncHandler catches rejected promises and forwards errors using next(error).
  3. Express routes errors to centralized error middleware.
  4. errorHandler converts errors into consistent JSON responses.
  5. Known MongoDB, Mongoose, and JWT errors are mapped to appropriate HTTP status codes.
  6. Unexpected production errors return a generic 500 response to avoid exposing internal details.
  7. Centralized handling reduces duplicated error-response logic across controllers.
- **Outcome:** Understood the complete error-handling lifecycle in an Express application.
- **Files modified:** None.
- **Status:** Completed
- **Evidence:** Attach screenshot of the CodeZero interaction.