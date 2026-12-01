# Decision Record #2: NafaSchool System Architecture

**Project:** NafaSchool School Fee Management System  
**Course:** MIT 624 AI-Powered Software Development  
**Decision:** Use a simple layered monolithic architecture with PostgreSQL.

## 1. Context

NafaSchool is being developed for Complexe Scolaire Les Palmiers in Pikine, Senegal, where one administrator, Mariama Diallo, manages approximately 380 pupils.  
The application must work on inexpensive mobile phones and other basic devices used by the school community.  
Internet access and mobile data connectivity are patchy and unreliable.  
The school has no budget for paid software licences or expensive infrastructure.  
One developer is responsible for building, testing, deploying, and maintaining the system.

## 2. Options considered

### Option A: Simple browser-based application with local storage

The application could run in a browser and store records locally on the device.

**Advantages:**
- Simple and inexpensive to build.
- Can work without an internet connection on the device.
- Requires little infrastructure.

**Disadvantages:**
- Records may remain on one device.
- Data sharing and backups are difficult.
- Multiple users cannot reliably work with the same records.

### Option B: Layered monolithic application with PostgreSQL

The application uses a client interface, a defined API, a backend application, and one PostgreSQL database.

**Advantages:**
- Clear separation between the interface, business rules, and data.
- Centralised pupil, fee, and payment records.
- Easier to test and maintain than a distributed system.
- PostgreSQL supports transactions and data integrity.

**Disadvantages:**
- Online access is needed for server-based operations.
- The system requires database hosting and backups.
- Authentication and authorisation must be completed before public production use.

### Option C: Distributed services or microservices

The system could be split into independently deployed services.

**Advantages:**
- Services can be scaled independently.
- Components can be deployed separately.

**Disadvantages:**
- More infrastructure and operational work.
- Harder for one developer to maintain.
- Unnecessary complexity for a school serving approximately 380 pupils.

## 3. Decision

Option B, a layered monolithic application using PostgreSQL, was selected. It provides centralised records, transaction support, and a manageable structure for one developer. The system will use a clear API contract between the client and backend. Payment records will be entered after cash or mobile-money payments have been confirmed; this project does not integrate directly with a payment gateway.

## 4. Consequences

**Positive consequences:**
- Pupil, guardian, fee schedule, and payment records are stored centrally.
- Server-side validation and calculations reduce reliance on the browser.
- Database transactions help protect payment records from inconsistent updates.
- The architecture is suitable for the current size and budget of the school.

**Trade-offs and limitations:**
- Server-based operations depend on internet connectivity.
- Database backups and access controls must be maintained.
- Authentication, authorisation, rate limiting, and audit logging are still required before public production deployment.
- The architecture may need revision if the school's requirements grow substantially.

## 5. Implementation boundary

The client communicates with the backend through documented API routes. The backend validates requests and applies business rules before reading or writing to PostgreSQL. Cash and mobile-money payments are confirmed outside the application and then recorded by an authorised school operator. No external payment gateway is connected in this version.
