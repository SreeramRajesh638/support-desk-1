// Manager dashboard: the whole team's tickets
angular.module('supportDesk')
  .controller('ManagerController', ['TicketService', 'ToastService', function (TicketService, ToastService) {
    var vm = this;
    vm.statuses = TicketService.STATUSES;
    vm.agents = TicketService.AGENTS;
    vm.isOverdue = TicketService.isOverdue;

    // Adds a percent to each item, relative to the largest count
    function withPercent(items) {
      var largest = Math.max.apply(null, items.map(function (i) { return i.count; })) || 1;
      items.forEach(function (i) { i.percent = i.count / largest * 100; });
      return items;
    }

    function refresh() {
      var active = TicketService.getActive();
      vm.active = active;
      vm.stats = TicketService.getStats();
      vm.unassigned = active.filter(function (t) { return !t.agent; });
      vm.urgent = active.filter(function (t) { return t.agent; }).slice(0, 5);
      vm.categories = withPercent(TicketService.CATEGORIES.map(function (c) {
        return { name: c, count: vm.stats.byCategory[c] };
      }));
      vm.team = withPercent(vm.agents.map(function (a) {
        return { name: a.name, count: active.filter(function (t) { return t.agent === a.name; }).length };
      }));
    }

    // Tickets created on each of the last 7 days
    function lastWeek() {
      var today = new Date().setHours(0, 0, 0, 0);
      var days = [6, 5, 4, 3, 2, 1, 0].map(function (ago) {
        var date = new Date(today);
        date.setDate(date.getDate() - ago);
        return { date: date, key: date.toDateString(), name: '', count: 0 };
      });
      TicketService.getAll().forEach(function (t) {
        var key = new Date(t.createdAt).toDateString();
        days.forEach(function (d) { if (d.key === key) { d.count++; } });
      });
      return withPercent(days);
    }
    vm.week = lastWeek();

    vm.assign = function (ticket, agentName) {
      TicketService.update(ticket.id, { agent: agentName });
      ToastService.show('Ticket ' + ticket.id + ' assigned to ' + agentName);
      refresh();
    };

    refresh();
  }]);
