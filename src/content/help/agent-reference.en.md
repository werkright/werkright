## Commands for the terminal

| Command                | What it does                                                  |
| ---------------------- | ------------------------------------------------------------- |
| `werkright login`      | connects the agent to your account                            |
| `werkright logout`     | forgets the key on this computer                              |
| `werkright status`     | shows the version and what is missing                         |
| `werkright daily`      | shows the last daily run                                      |
| `werkright reports on` | reports failed forms without asking, `off` ends that          |
| `werkright mcp`        | the server your assistant starts, you do not need it yourself |

## What your assistant can use

You do not have to know these names, just say what you want. They help when your assistant asks which tools it may use.

| Tool                                                                                                      | What it does                                                            |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `job_search`, `job_get`                                                                                   | search jobs and read ads                                                |
| `job_questions`                                                                                           | read what an application form asks                                      |
| `job_apply`                                                                                               | fill in a form, and send it after your approval                         |
| `run_result`                                                                                              | see how a run ended that waited for you                                 |
| `site_sign_in`, `site_signed_in`                                                                          | you sign in to a job site by hand                                       |
| `site_sign_up_questions`, `site_sign_up`                                                                  | prepare a new account on a job site, you complete it                    |
| `site_profile`, `site_update_profile`                                                                     | read your profile there and change what you approve                     |
| `applications_list`, `application_get`, `application_save`, `application_add_events`, `applications_sync` | your application tracker                                                |
| `daily_start`, `daily_done`, `daily_decide`, `daily_profile`                                              | the [daily run](help:daily-run)                                         |
| `document_pdf`                                                                                            | turn a CV or letter into a PDF on your computer                         |
| `guide`                                                                                                   | rules for matching, CVs and letters                                     |
| `plan_status`, `plan_subscribe`, `plan_cancel`                                                            | your plan                                                               |
| `next_steps`                                                                                              | shows what is open: drafts, follow ups, new jobs of your saved searches |
| `report_problem`                                                                                          | offer you a report about a failed form                                  |
| `suggest_improvement`                                                                                     | offer you to send us an idea, you read the text first                   |
| `account_sign_in`, `status`                                                                               | connect the agent and check it                                          |

Only `job_apply`, `site_sign_up` and `site_update_profile` can send something to another website, and each needs you.

## Updates

Your package manager updates the agent. On Debian, Ubuntu and Fedora the package brings our source along, so new versions come with `apt upgrade` or `dnf upgrade`. For Claude Desktop, download the new file and open it.

Once a day the agent looks for the number of the newest version. `werkright status` and the approval page then say how to update. Set the environment variable `WERKRIGHT_NO_UPDATE_CHECK=1` to turn that off.

## Limits

- One application at a time.
- Two applications within 24 hours in the free plan, without a limit in [Pro](/pricing).
- Forms of 10 different jobs within 24 hours in the free plan, of 100 in Pro. Opening the same form again does not count. This keeps programs from copying our instructions.
- 1,000 job reads within 24 hours, on an account's first day 300. An ad counts one, a search counts one for every 20 jobs it goes through.
- What is used and when it goes on is in your [settings](/settings) under Plan. You can also ask your assistant.
- An approval page waits 15 minutes for you.
- A second application to the same job is refused unless you ask for it.

## Versions

What changed in each version is on [GitHub](https://github.com/werkright/werkright-agent/releases).
