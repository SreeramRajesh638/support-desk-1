# Support Desk

A customer support ticket management system, built as a single page application (SPA) with AngularJS 1.8.

## How to run

1. On GitHub, click **Code > Download ZIP** and extract it (or clone the repository).
2. Double-click `index.html` to open it in a browser.

No installation, server or internet connection is needed. AngularJS is included in the `lib` folder.

## Features

- **Login and sign-up:** each user signs in with an email and password and sees only their own dashboard; new customers can create an account
- **Dark and light themes**
- **Manager dashboard:** a line of upcoming deadlines, charts by status, day, agent and category, and tickets waiting for an agent
- **Agent dashboard:** the agent's own tickets in order of due time, and free tickets to take
- **Customer dashboard:** quick buttons for each kind of problem, and the customer's own requests, their progress and the latest reply
- **Ticket board:** one column for each status; drag a card to another column to change its status
- **Ticket list:** search, filter by status and priority, sort by any column, and move between pages
- **Create, edit and delete tickets**, with form validation
- **Ticket details:** change the status, assign an agent, add replies or internal notes, and see the history
- **Live preview:** the ticket form shows the ticket as you type (two-way data binding)
- **Agents:** the number of active and finished tickets for each agent
- **Due times:** set from the priority (Urgent 4 hours, High 24, Medium 72, Low 120)

## Project structure

```
index.html                 Page shell and the view templates
css/style.css              Styles
js/app.js                  Module and routes
js/filters.js              Custom filters
js/directives.js           Custom directives for drag and drop
js/components.js           Icons, priority signal, status chart and deadline line
js/services/               Ticket data, user accounts, signed-in user and toasts
js/controllers/            One controller for each view
lib/                       AngularJS, ngRoute and the Red Hat fonts
```

## Routes

| URL | View |
| --- | --- |
| `#!/login` | Login |
| `#!/signup` | Create a customer account |
| `#!/manager` | Manager dashboard |
| `#!/agent` | Agent dashboard |
| `#!/customer` | Customer dashboard |
| `#!/tickets` | Ticket board and list |
| `#!/new` | New ticket form |
| `#!/tickets/:id` | Ticket details |
| `#!/tickets/:id/edit` | Edit ticket form |
| `#!/agents` | Agents |

## Who can do what

| Action | Manager | Agent | Customer |
| --- | --- | --- | --- |
| Create a ticket | Yes | Yes | Yes |
| See all tickets | Yes | Yes | Own only |
| Edit, assign and change status | Yes | Yes | Close or reopen a resolved request |
| Write and see internal notes | Yes | Yes | No |
| Delete a ticket | Yes | No | No |
| See the Agents page | Yes | No | No |

The route guard in `js/app.js` applies these page rules.

## Demo accounts

The password for every demo account is `demo123`.

| Email | Name | Role |
| --- | --- | --- |
| manager@example.com | Asha Menon | Manager |
| priya@example.com | Priya Nair | Agent |
| arjun@example.com | Arjun Mehta | Agent |
| kavya@example.com | Kavya Iyer | Agent |
| rahul@example.com | Rahul Das | Agent |
| ananya.rao@example.com | Ananya Rao | Customer |
| vikram.singh@example.com | Vikram Singh | Customer |

Accounts made on the sign-up page are saved in the browser with a salted password hash. The login still runs in the browser, so a technical user could get around it. A real system must check passwords and permissions on a server.

## AngularJS concepts used

| Concept | Where |
| --- | --- |
| Module and dependency injection | `js/app.js` and every controller |
| Routing (`ngRoute`, `ng-view`) | `js/app.js`, `index.html` |
| Route guard (`$routeChangeStart`) | `js/app.js` |
| Two-way data binding (`ng-model`) | Forms and list filters |
| Promises (`$q`) | `js/services/userService.js` |
| Services (factories) | `js/services/` |
| Custom filters | `js/filters.js` |
| Components with inputs | `js/components.js` |
| Custom directives (`ticket-drag`, `ticket-drop`) | `js/directives.js` |
| Directives (`ng-repeat`, `ng-if`, `ng-class`, `ng-options`) | Templates in `index.html` |
| Form validation | New and edit ticket form |

## Data storage

Tickets are saved in the browser's `localStorage`, so they remain after a refresh but stay in that one browser. To go back to the sample tickets, run `localStorage.removeItem('supportDesk.tickets')` in the browser console and refresh the page.

To connect a real backend, change `js/services/ticketService.js` to call an API with `$http`.
