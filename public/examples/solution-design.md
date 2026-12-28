---
app: md2docs
title: "Library Assistant: solution design"
organization: Riverside Library
date: 12 January 2027
template: Client Proposal
page: landscape
footer: "{{title}} · {{date}} | Confidential · Page {{page}}"
---
# Library Assistant: how it works

::: lead
Staff ask a question in the library app and get an answer they are allowed to see.
:::

```architecture
staff "Library staff | signed in" [icon: users, beside: chat]

group app "Library system | checks the user and keeps the data" [color: blue] {
  row {
    chat "Chat panel | in the library app" [icon: chat]
    api "Library API | login, permission, | daily limit" [icon: aws-fargate]
  }
  row {
    audit "Audit record | who asked, when" [icon: aws-dynamodb]
    loans "Live loans | today's numbers" [icon: aws-aurora, style: planned, badge: "Release 2, after approval"]
    guides "Staff guides | files in S3" [icon: aws-s3]
  }
}
group ai "Amazon Bedrock | searches, understands and answers" [color: green] {
  row {
    agent "Agent | runs each chat" [icon: aws-bedrock]
    model "Claude | the AI model" [icon: aws-bedrock]
  }
  row {
    kb "Knowledge base | finds the right page" [icon: aws-bedrock]
    memory "Chat memory | for follow-ups" [icon: aws-bedrock]
    guard "Guardrails | safety check" [icon: aws-bedrock]
  }
}

staff <-> chat
1+6. chat <-> api
2. api <-> agent
3+5. agent <-> model
6. api -> audit
4. api -> loans
4. api -> kb
guides -> kb : Sync
agent <-> memory
model <-> guard
```

::: steps [blue]
1. **Ask** Staff type a question in the library app.
2. **Check** The API checks who the user is and what they may see.
3. **Understand** The agent asks the model what information is needed.
4. **Get information** The API searches the guides or reads live loans.
5. **Write** The model writes a short answer. Guardrails check it.
6. **Show and record** The answer appears in the chat and is recorded.
:::

::: small
**Example:** “How do I renew a loan?” gives the steps from the staff guide. “And for a group?” also works, because the chat memory knows what was asked before.
:::

::: columns
::: panel Estimated running cost | example numbers, per month
| Questions | Guides only | Guides and loans |
| --- | --- | --- |
| 1,000 (pilot) | $12 | $14 |
| ==10,000 (live)== | $61 | $72 |
| 50,000 (growth) | $280 | $335 |
:::
+++
::: panel What you pay for | at 10,000 questions, rounded
::: figures
- **$24** Guardrails | safety checks
- **$21** Model | the answers
- **$18** Agent | chat and memory
- **$9** Other | search, logs
:::
:::
:::

<!-- pagebreak -->

# AWS architecture

::: lead
One environment. The network that runs today, with the new assistant services added.
:::

```architecture
row {
  staff "Library staff | web browser" [icon: users, beside: cdn]
  group aws "AWS Cloud" [kind: aws] {
    group region "Region: Europe (Ireland)" [kind: region] {
      row {
        column {
          row {
            cdn "CloudFront | library app | + **new chat panel**" [icon: aws-cloudfront, style: new]
            login "Cognito | login and MFA" [icon: aws-cognito]
          }
          group vpc "VPC" [kind: vpc] {
            row {
              group public "Public subnets" [kind: public] {
                alb "Load balancer | API traffic" [icon: aws-elb]
              }
            }
            row {
              group private "Private subnets: application" [kind: private] {
                api "Library API | on ECS Fargate | + **new assistant module**" [icon: aws-fargate, style: new]
                endpoints "VPC endpoints | private route" [icon: aws-vpc, style: new]
              }
            }
            row {
              group data "Private subnets: data" [kind: private] {
                redis "ElastiCache | daily limit" [icon: aws-elasticache]
                db "Aurora PostgreSQL | permissions, loans" [icon: aws-aurora]
              }
            }
          }
        }
        column {
          group bedrock "Amazon Bedrock" [color: green, style: outline] {
            row {
              agent "Agent | runs each chat" [icon: aws-bedrock, style: new]
              model "Claude | writes the answer" [icon: aws-bedrock, style: new]
            }
            row {
              memory "Chat memory | kept for 7 days" [icon: aws-bedrock, style: new]
              guard "Guardrails | question and answer" [icon: aws-bedrock, style: new]
            }
            row [align: start] {
              kb "Knowledge base | searches the guides" [icon: aws-bedrock, style: new]
            }
          }
          group s3 "Amazon S3" [color: olive, style: outline] {
            index "Search index | S3 Vectors" [icon: aws-s3, style: new]
            bucket "Staff guides | approved pages" [icon: aws-s3, style: new]
          }
        }
      }
      row {
        group ops "Security and operations" [color: gray, style: outline] {
          iam "IAM | least-access roles" [icon: aws-iam]
          kms "KMS | encryption keys" [icon: aws-kms]
          logs "CloudWatch | logs and alarms" [icon: aws-cloudwatch]
          trail "CloudTrail | change record" [icon: aws-cloudtrail]
        }
      }
    }
  }
}

1. staff <-> cdn
cdn <-> alb
alb <-> api
login --> api
api <-> endpoints
api <-> redis
4,6. api <-> db
2. endpoints <-> agent
4. endpoints <-> kb
3,5. agent <-> model
agent <-> memory
model <-> guard
kb <-> index
bucket -> kb : Sync

legend "New or changed" [style: new]
legend "Already running" [style: card]
legend "**1** Ask   **2** Check   **3** Understand   **4** Get information   **5** Write   **6** Record"
legend "Supporting" [style: dashed]
```

::: center
The step numbers are the same as on the page before.
:::

<!-- pagebreak -->

# What each service does

::: lead
Green parts are added for the assistant. The others already run today.
:::

| Service | Job in the assistant | Why we use it |
| --- | --- | --- |
| 🟢 Agent | Runs the chat: passes messages between the model and the tools | AWS runs and scales it |
| 🟢 Chat memory | Keeps the recent chat for 7 days | Follow-up questions work |
| 🟢 Claude | Understands the question and writes the answer | Clear answers in plain words |
| 🟢 Guardrails | Checks the question and the answer | A second safety layer outside the model |
| 🟢 Knowledge base | Finds the right guide for a question | Answers come from approved pages |
| 🟢 VPC endpoints | Private route from the API to Bedrock | Traffic stays off the public internet |
| ECS Fargate | Checks the user, runs the tools, saves the record | Permissions and data are already here |
| Aurora PostgreSQL | Permissions, loans and audit records | The database that runs today |
| ElastiCache | Counts the questions of each user per day | Stops misuse and unexpected cost |
| IAM, KMS, CloudWatch | Access roles, encryption, alarms | Standard security and monitoring |

<!-- pagebreak -->

# Access, safety and audit

::: lead
The library API decides what each person can see, before anything is sent to the model.
:::

::: columns
### Examples

| Who asks | Question | Result |
| --- | --- | --- |
| Front desk | How do I renew a loan? | Gets the steps |
| Volunteer | How do I add a user? | Told to ask an administrator |
| Manager | How many loans are late? | Gets the number for their branch |

### Safety

- Permission is checked **twice**: when the question arrives, and before anything is returned.
- The assistant can only search guides and read today's numbers. It cannot change anything.
- If there is no guide for a question, it says so. It does not guess.
+++
### What is stored

| Data | Where | How long |
| --- | --- | --- |
| Audit: who, when, result | Aurora | 2 years |
| Recent chat text | Chat memory | 7 days |
| Daily question count | ElastiCache | 1 day |

### Audit

- One record for every question.
- The text of the question is **not** saved there, because it could name a reader.
- An alarm tells the team if a record cannot be saved.
:::

## When a guide changes

::: flow [green]
1. **Edit** Update the guide
2. **Approve** A person checks the steps
3. **Publish** Upload to S3 and sync
4. **Answer** The next answer uses the new page
:::

<!-- pagebreak -->

# Cost

::: lead
Example numbers in USD per month, before tax. Replace them with your own estimate.
:::

::: columns
### By number of questions

| Questions per month | Release 1 | Release 2 |
| --- | ---: | ---: |
| 1,000 (pilot) | $12 | $14 |
| ==10,000 (live)== | $61 | $72 |
| 50,000 (growth) | $280 | $335 |

### What makes up the cost

| Item | Release 1 | Release 2 |
| --- | ---: | ---: |
| Guardrails | $24 | $24 |
| Model | $12 | $21 |
| Agent and memory | $18 | $18 |
| Search and logs | $7 | $9 |
| **Total** | **$61** | **$72** |
+++
### Please note

- **These are examples**, not a quote.
- **Not included:** design, build and support work.
- **Assumption:** real use is measured during the pilot.

### How the cost is controlled

- A daily question limit for each user.
- A limit on the length of an answer.
- A budget alert.

::: panel Approvals needed [blue]
1. Keep chat text for 7 days, for follow-up questions.
2. Release 2: send today's loan counts, with no reader names, to the model.
:::
:::
