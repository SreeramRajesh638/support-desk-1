// All ticket data goes through this service. Data is kept in the browser's
// localStorage, so it survives a page refresh. To use a real backend later,
// only this file needs to change (replace load/persist with $http calls).
angular.module('supportDesk')
  .factory('TicketService', ['$window', function ($window) {
    var STORAGE_KEY = 'supportDesk.tickets';
    var HOUR = 60 * 60 * 1000;

    var STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
    var PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
    var CATEGORIES = ['Technical issue', 'Billing', 'Account access', 'Delivery', 'General question'];
    var AGENTS = [
      { name: 'Priya Nair', team: 'Technical' },
      { name: 'Arjun Mehta', team: 'Billing' },
      { name: 'Kavya Iyer', team: 'Accounts' },
      { name: 'Rahul Das', team: 'Delivery' }
    ];

    // Hours allowed to resolve a ticket, by priority
    var DUE_HOURS = { Urgent: 4, High: 24, Medium: 72, Low: 120 };

    var tickets = load() || sampleTickets();

    function load() {
      try {
        var data = JSON.parse($window.localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data : null;
      } catch (e) {
        return null;
      }
    }

    function persist() {
      try {
        // angular.toJson removes AngularJS's internal $$hashKey properties
        $window.localStorage.setItem(STORAGE_KEY, angular.toJson(tickets));
      } catch (e) {
        // Storage blocked or full: the app still works until the page is closed
      }
    }

    function dueDate(createdAt, priority) {
      return createdAt + DUE_HOURS[priority] * HOUR;
    }

    function log(ticket, text) {
      ticket.history.push({ text: text, at: Date.now() });
    }

    function getAll() {
      return tickets;
    }

    function getById(id) {
      return tickets.find(function (t) { return t.id === Number(id); });
    }

    function create(data) {
      var now = Date.now();
      var highestId = tickets.reduce(function (max, t) { return Math.max(max, t.id); }, 1000);
      var ticket = {
        id: highestId + 1,
        customer: data.customer,
        email: data.email,
        subject: data.subject,
        description: data.description,
        category: data.category,
        priority: data.priority,
        agent: data.agent || null,
        status: 'Open',
        createdAt: now,
        dueAt: dueDate(now, data.priority),
        comments: [],
        history: []
      };
      log(ticket, 'Ticket created');
      if (ticket.agent) { log(ticket, 'Assigned to ' + ticket.agent); }
      tickets.push(ticket);
      persist();
      return ticket;
    }

    // Applies only the fields that changed and records each one in the history
    function update(id, changes) {
      var ticket = getById(id);
      if (!ticket) { return; }

      ['customer', 'email', 'subject', 'description', 'category', 'priority', 'status', 'agent']
        .forEach(function (field) {
          if (!(field in changes)) { return; }
          var value = changes[field] || null;
          if (value === ticket[field]) { return; }

          ticket[field] = value;
          if (field === 'agent') {
            log(ticket, value ? 'Assigned to ' + value : 'Unassigned');
          } else if (field === 'status' || field === 'priority') {
            log(ticket, 'Changed ' + field + ' to ' + value);
          } else {
            log(ticket, 'Updated ' + field);
          }
          if (field === 'priority') {
            ticket.dueAt = dueDate(ticket.createdAt, value);
          }
        });
      persist();
    }

    function remove(id) {
      var index = tickets.indexOf(getById(id));
      if (index !== -1) {
        tickets.splice(index, 1);
        persist();
      }
    }

    // comment: { author, text, internal, fromCustomer }
    function addComment(id, comment) {
      var ticket = getById(id);
      if (!ticket) { return; }
      ticket.comments.push({
        author: comment.author,
        text: comment.text,
        internal: !!comment.internal,
        fromCustomer: !!comment.fromCustomer,
        at: Date.now()
      });
      persist();
    }

    function isActive(ticket) {
      return ticket.status === 'Open' || ticket.status === 'In Progress';
    }

    function isOverdue(ticket) {
      return isActive(ticket) && ticket.dueAt < Date.now();
    }

    // Active tickets, with the earliest due time first
    function getActive() {
      return tickets.filter(isActive).sort(function (a, b) { return a.dueAt - b.dueAt; });
    }

    // One entry for each customer email found in the tickets
    function getCustomers() {
      var byEmail = {};
      tickets.forEach(function (t) { byEmail[t.email] = { name: t.customer, email: t.email }; });
      return Object.keys(byEmail).map(function (email) { return byEmail[email]; });
    }

    function getStats() {
      var stats = { byStatus: {}, byCategory: {}, overdue: 0 };
      STATUSES.forEach(function (s) { stats.byStatus[s] = 0; });
      CATEGORIES.forEach(function (c) { stats.byCategory[c] = 0; });
      tickets.forEach(function (t) {
        stats.byStatus[t.status]++;
        stats.byCategory[t.category]++;
        if (isOverdue(t)) { stats.overdue++; }
      });
      return stats;
    }

    // Demo data shown the first time the app is opened
    function sampleTickets() {
      // [customer, subject, description, category, priority, status, agent index, hours ago]
      var rows = [
        ['Ananya Rao', 'Cannot log in after password reset', 'I reset my password this morning but the new one is rejected.', 'Account access', 'High', 'Open', 2, 5],
        ['Vikram Singh', 'Charged twice for the same order', 'My card shows two payments for one order. Please refund one.', 'Billing', 'Urgent', 'In Progress', 1, 6],
        ['Meera Joshi', 'App closes when uploading a photo', 'The app closes as soon as I choose a photo from the gallery.', 'Technical issue', 'High', 'In Progress', 0, 20],
        ['Karan Patel', 'Package not delivered', 'Tracking says delivered, but nothing has arrived.', 'Delivery', 'High', 'Open', 3, 30],
        ['Ananya Rao', 'How do I change my delivery address?', 'I moved recently and want to update my saved address.', 'General question', 'Low', 'Resolved', 3, 50],
        ['Rohan Gupta', 'Invoice shows the wrong company name', 'Please correct the company name on last month\'s invoice.', 'Billing', 'Medium', 'Open', null, 26],
        ['Divya Menon', 'Verification code never arrives', 'I have requested the code five times and received nothing.', 'Account access', 'Urgent', 'Open', null, 1],
        ['Aditya Verma', 'Search results page is blank', 'Searching for any product shows an empty page in Chrome.', 'Technical issue', 'Medium', 'In Progress', 0, 40],
        ['Ananya Rao', 'Received the wrong item', 'I ordered a blue jacket and received a red one.', 'Delivery', 'Medium', 'Closed', 3, 120],
        ['Farhan Ali', 'Request to close my account', 'Please close my account and confirm by email.', 'Account access', 'Low', 'Closed', 2, 150],
        ['Lakshmi Pillai', 'Page loads slowly on mobile data', 'The home page takes around 20 seconds to open on my phone.', 'Technical issue', 'Low', 'Open', 0, 10]
      ];

      return rows.map(function (r, i) {
        var createdAt = Date.now() - r[7] * HOUR;
        var agent = r[6] === null ? null : AGENTS[r[6]].name;
        var ticket = {
          id: 1001 + i,
          customer: r[0],
          email: r[0].toLowerCase().replace(' ', '.') + '@example.com',
          subject: r[1],
          description: r[2],
          category: r[3],
          priority: r[4],
          status: r[5],
          agent: agent,
          createdAt: createdAt,
          dueAt: dueDate(createdAt, r[4]),
          comments: [],
          history: [{ text: 'Ticket created', at: createdAt }]
        };
        if (agent) {
          ticket.history.push({ text: 'Assigned to ' + agent, at: createdAt + HOUR / 4 });
        }
        if (r[5] !== 'Open') {
          ticket.history.push({ text: 'Changed status to ' + r[5], at: createdAt + HOUR / 2 });
          ticket.comments.push({
            author: agent,
            text: 'Hello ' + r[0].split(' ')[0] + ', thank you for contacting us. I am looking into this now.',
            internal: false,
            at: createdAt + HOUR / 2
          });
        }
        return ticket;
      });
    }

    return {
      STATUSES: STATUSES,
      PRIORITIES: PRIORITIES,
      CATEGORIES: CATEGORIES,
      AGENTS: AGENTS,
      DUE_HOURS: DUE_HOURS,
      getAll: getAll,
      getActive: getActive,
      getCustomers: getCustomers,
      getById: getById,
      create: create,
      update: update,
      remove: remove,
      addComment: addComment,
      isActive: isActive,
      isOverdue: isOverdue,
      getStats: getStats
    };
  }]);
