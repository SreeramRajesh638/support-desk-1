angular.module('supportDesk')
  .controller('AgentsController', ['TicketService', function (TicketService) {
    var vm = this;
    var tickets = TicketService.getAll();

    vm.agents = TicketService.AGENTS.map(function (agent) {
      var own = tickets.filter(function (t) { return t.agent === agent.name; });
      var active = own.filter(TicketService.isActive).length;
      return { name: agent.name, team: agent.team, active: active, done: own.length - active };
    });

    // Bar lengths are relative to the busiest agent
    var busiest = Math.max.apply(null, vm.agents.map(function (a) { return a.active; })) || 1;
    vm.agents.forEach(function (a) { a.percent = a.active / busiest * 100; });

    vm.unassigned = tickets.filter(function (t) {
      return !t.agent && TicketService.isActive(t);
    }).length;
  }]);
