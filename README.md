![logo](logo.jpg)

# JudgeMyCode

Judge My Code is a code judger, just like judge0 (but worse 😛) and everything writen by AI.

## 🚀 What's this?

It's a digital arena where you can flex your coding muscles. You write the code, we run it in a secure sandbox, and give you instant feedback. We support **JavaScript**, **Python**, **PHP**, **C++**, and **C**. We judge your submissions. Harshly? Maybe. Accurately? Definitely.

## ✨ Cool Stuff

-   **Polyglot**: We speak your language (as long as it's one of the 5 we support).
-   **Safe & Sound**: We use [Piston](https://github.com/engineer-man/piston) so you can't break our server (nice try).
-   **Instant Gratification**: Get feedback faster than your ex replies.
-   **Fancy Editor**: We got Monaco Editor, so you feel like a pro.
-   **Modern Tech**: Built with the shiny new Next.js 16, Tailwind v4, and other cool buzzwords.

## 🛠️ The Stack

-   **The Brains**: Next.js 16 (App Router) & TypeScript
-   **The Brawn**: PostgreSQL & Prisma
-   **The Bouncer**: NextAuth.js v5
-   **The Look**: Tailwind CSS v4
-   **The Speed**: Bun
-   **The Box**: Docker

## 🏃‍♂️ How to Run It

You want to run this locally? Cool. Here's how.

### Prerequisites
You need **Bun**, **Docker**, and **PostgreSQL**. You know the drill.

### Let's Go

1.  **Clone it**:
    ```bash
    git clone https://github.com/yourusername/judgemycode.git
    cd judgemycode
    ```

2.  **Install stuff**:
    ```bash
    bun install
    ```

3.  **Secrets**:
    Make a `.env` file. Don't share it.
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/judgemycode?schema=public"
    AUTH_SECRET="shhhhh-its-a-secret"
    ```

4.  **Database Magic**:
    ```bash
    bun run prisma migrate dev --name init
    bun run prisma db seed
    ```

5.  **Blast Off**:
    ```bash
    bun run dev
    ```
    Go to `http://localhost:3000`.

### Or just use Docker
If you're lazy (efficient), just do this:
```bash
docker-compose up -d --build
```

## 📂 Where is everything?

-   `app/`: The main stuff.
-   `components/`: Lego blocks.
-   `lib/`: Helper elves.
-   `prisma/`: Database blueprints.

## 📄 License

MIT. Do whatever you want.
