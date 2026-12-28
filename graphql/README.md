# Basic GraphQL API Experiment

## Aim

Build and run a beginner-friendly GraphQL API that returns a welcome message and sample student records, including a lookup by student ID.

## Technologies Used

- Node.js
- Express.js 4
- GraphQL 15
- `express-graphql` 0.12
- GraphiQL

Student records are stored in memory. This experiment does not require a database.

## Prerequisites

- Node.js and npm installed
- A terminal opened in this `graphql` project folder

## Installation

Install the required dependencies:

```bash
npm install express@4 graphql@15 express-graphql@0.12.0
```

The dependency versions are recorded in `package.json` and `package-lock.json`; `node_modules/` is excluded from version control.

## Project Structure

```text
graphql/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Start the Server

From this folder, run:

```bash
npm start
```

When the server starts, the terminal displays:

```text
Server running on port 3000
```

## GraphiQL Endpoint

Open [http://localhost:3000/graphql](http://localhost:3000/graphql) in a browser to use the GraphiQL interface. The GraphQL API is available at the same endpoint.

## GraphQL Queries and Expected Responses

### 1. Welcome Message

```graphql
{
  hello
}
```

Expected JSON:

```json
{
  "data": {
    "hello": "Welcome to GraphQL API"
  }
}
```

### 2. Display All Students

```graphql
{
  getStudents {
    id
    name
    age
  }
}
```

Expected JSON:

```json
{
  "data": {
    "getStudents": [
      { "id": 1, "name": "Amit", "age": 20 },
      { "id": 2, "name": "Riya", "age": 21 },
      { "id": 3, "name": "Rahul", "age": 22 }
    ]
  }
}
```

### 3. Search Student by ID

```graphql
{
  getStudent(id: 1) {
    name
    age
  }
}
```

Expected JSON:

```json
{
  "data": {
    "getStudent": {
      "name": "Amit",
      "age": 20
    }
  }
}
```

An ID that does not match a student returns `null`. For example:

```graphql
{
  getStudent(id: 999) {
    name
    age
  }
}
```

Expected JSON:

```json
{
  "data": {
    "getStudent": null
  }
}
```

## Concepts

### Schema

The schema is created with `buildSchema`. It defines a `Student` with integer `id` and `age` fields and a string `name` field. Its `Query` type describes the available operations: `hello`, `getStudents`, and `getStudent(id: Int)`.

### Query

A query asks the API for specific data. Clients select only the fields they need, such as `name` and `age` for one student, or all three fields for every student.

### Resolver

A resolver supplies the value for a schema field. The `hello` resolver returns the welcome text, `getStudents` returns the in-memory array, and `getStudent` searches that array by ID. If no record matches, `getStudent` returns `null`.

### GraphiQL

GraphiQL is an interactive browser-based GraphQL IDE enabled here with `graphiql: true`. It provides a query editor and response panel and can display schema documentation.

## Using the GraphiQL Interface

1. Start the server with `npm start`.
2. Visit `http://localhost:3000/graphql`.
3. Enter one of the queries above in the editor.
4. Click the Run button (or use the interface's run shortcut) to execute it.
5. Inspect the JSON response in the results panel.

## Experiment Result and Conclusion

The API defines and serves the requested student queries through GraphQL, while GraphiQL provides an interface for exploring and executing them. Data is held only in memory and resets when the server restarts; no database is needed.
