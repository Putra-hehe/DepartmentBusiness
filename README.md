
  # Enterprise Management System Blueprint

  This is a code bundle for Enterprise Management System Blueprint. The original project is available at https://www.figma.com/design/U5g26hmgNNKbll852Z8UDd/Enterprise-Management-System-Blueprint.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Login / Register (Admin Approval) + Firebase

  This project now includes:

  - Email/password login
  - Register flow that creates a **pending** user profile
  - Admin approval screen to **Approve / Reject** new registrations

  ### 1) Create a Firebase project

  - Create a Firebase project
  - Enable **Authentication → Sign-in method → Email/Password**
  - Create **Cloud Firestore** (in production or test mode)

  ### 2) Configure environment variables

  Copy `.env.example` to `.env` and fill with your Firebase Web App config:

  ```bash
  cp .env.example .env
  ```

  Then set `VITE_ADMIN_EMAILS` (comma-separated) with your admin emails.

  ### 3) Firestore security rules

  The sample rules are provided in `firestore.rules`.
  Apply them in Firebase Console (Firestore → Rules) or via Firebase CLI.

  ### 4) Create an admin user

  Two options:
  - Register using an email that exists in `VITE_ADMIN_EMAILS` (the app will auto-create your profile as `admin`).
  - Or create a user in Firebase Auth manually, then create a matching Firestore document in `users/{uid}` with:
    - `role: "admin"`
    - `status: "approved"`

  # DepartmentBusiness
