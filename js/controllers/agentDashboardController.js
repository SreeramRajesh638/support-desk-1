// Agent dashboard: the signed-in agent's own tickets
angular.module('supportDesk')
  .controller('AgentDashboardController', ['SessionService', 'TicketService', 'ToastService',
    function (SessionService, TicketService, ToastService) {
      var vm = this;
      var me = SessionService.user.name;
      vm.name = me;
      vm.isOverdue = TicketService.isOverdue;

      // The button shown for each status, and the status it leads to
      vm.nextStep = {
        'Open': { label: 'Start work', status: 'In Progress' },
        'In Progress': { label: 'Mark as resolved', status: 'Resolved' }
      };

      function refresh() {
        var active = TicketService.getActive();
        var mine = active.filter(function (t) { return t.agent === me; });
        vm.current = mine[0];
        vm.queue = mine.slice(1);
        vm.available = active.filter(function (t) { return !t.agent; });
        vm.mine = mine;
        if (vm.current) {
          // Share of the allowed time that is still left, for the ring
          var left = vm.current.dueAt - Date.now();
          vm.timeLeft = Math.max(0, left / (vm.current.dueAt - vm.current.createdAt) * 100);
        }
        vm.activeCount = mine.length;
        vm.overdueCount = mine.filter(TicketService.isOverdue).length;
        vm.finishedCount = TicketService.getAll().filter(function (t) {
          return t.agent === me && !TicketService.isActive(t);
        }).length;
      }

      vm.advance = function (ticket) {
        var status = vm.nextStep[ticket.status].status;
        TicketService.update(ticket.id, { status: status });
        ToastService.show('Ticket ' + ticket.id + ' moved to ' + status);
        refresh();
      };

      vm.take = function (ticket) {
        TicketService.update(ticket.id, { agent: me });
        ToastService.show('Ticket ' + ticket.id + ' is now yours');
        refresh();
      };

      refresh();
    }]);
