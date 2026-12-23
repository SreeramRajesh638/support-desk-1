// Reusable components (AngularJS 1.5+). Each one has its own template and inputs.
angular.module('supportDesk')

  // <icon name="tickets"></icon>
  .component('icon', {
    bindings: { name: '@' },
    template: '<svg viewBox="0 0 24 24" aria-hidden="true"><path ng-attr-d="{{$ctrl.paths[$ctrl.name]}}"></path></svg>',
    controller: function () {
      this.paths = {
        dashboard: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',
        tickets: 'M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v12h-4z',
        agents: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.8 3.5 5.5',
        work: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',
        search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20',
        plus: 'M12 5v14M5 12h14',
        sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
        moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
        'technical-issue': 'M3 5h18v11H3zM9 20h6M12 16v4',
        billing: 'M3 6h18v12H3zM3 10h18M7 15h3',
        'account-access': 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
        delivery: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
        'general-question': 'M4 4h16v12H11l-5 4v-4H4zM9.5 8.5c.5-2 5-2 5 .5 0 1.5-2.5 1.5-2.5 3'
      };
    }
  })

  // <prio level="t.priority"></prio> shows the priority as signal bars and a word
  .component('prio', {
    bindings: { level: '<' },
    template: '<span class="prio" ng-class="$ctrl.level | cssName"><i></i><i></i><i></i><i></i>{{$ctrl.level}}</span>'
  })

  // <status-donut stats="vm.stats"></status-donut>
  .component('statusDonut', {
    bindings: { stats: '<' },
    template:
      '<svg viewBox="0 0 120 120" role="img" aria-label="Share of tickets by status">' +
        '<circle class="donut-track" cx="60" cy="60" r="48"></circle>' +
        '<circle ng-repeat="p in $ctrl.parts track by p.status" class="donut-part" ng-class="p.status | cssName" cx="60" cy="60" r="48" pathLength="100"' +
        ' ng-attr-stroke-dasharray="{{p.length}} 100" ng-attr-stroke-dashoffset="{{-p.start}}"><title>{{p.status}}: {{p.count}}</title></circle>' +
        '<text class="donut-total" x="60" y="64">{{$ctrl.total}}</text><text class="donut-label" x="60" y="80">tickets</text>' +
      '</svg>',
    controller: ['TicketService', function (TicketService) {
      var $ctrl = this;
      $ctrl.$onChanges = function () {
        var counts = $ctrl.stats.byStatus;
        var start = 0;
        $ctrl.total = TicketService.STATUSES.reduce(function (sum, s) { return sum + counts[s]; }, 0);
        $ctrl.parts = TicketService.STATUSES
          .filter(function (s) { return counts[s] > 0; })
          .map(function (s) {
            var share = counts[s] / $ctrl.total * 100;
            var gap = share < 100 ? 1 : 0;
            var part = { status: s, count: counts[s], start: start, length: share - gap };
            start += share;
            return part;
          });
      };
    }]
  })

  // <deadline-line tickets="vm.active"></deadline-line>
  // Places each active ticket on a line by its due time. Later hours are
  // squeezed closer together so that the next few hours have more room.
  .component('deadlineLine', {
    bindings: { tickets: '<' },
    template:
      '<div class="line-scroll"><div class="line" ng-style="{height: $ctrl.height + \'px\'}">' +
        '<div class="line-late" ng-style="{width: $ctrl.now + \'%\'}"></div>' +
        '<div class="line-tick" ng-repeat="t in $ctrl.ticks" ng-class="{now: t.label === \'Now\'}" ng-style="{left: t.at + \'%\'}"><span>{{t.label}}</span></div>' +
        '<a class="pin" ng-repeat="p in $ctrl.pins track by p.ticket.id" ng-href="#!/tickets/{{p.ticket.id}}"' +
        ' ng-class="[$ctrl.cssName(p.ticket.priority), p.at > 60 ? \'tip-left\' : \'\']" ng-style="{left: p.at + \'%\', top: p.top + \'px\'}">' +
          '<b>{{p.ticket.id}}</b><small>{{p.ticket.dueAt | dueText}}</small>' +
          '<span class="tip"><b>{{p.ticket.subject}}</b>{{p.ticket.priority}} priority, {{p.ticket.agent || "unassigned"}}</span>' +
        '</a>' +
      '</div></div>',
    controller: ['cssNameFilter', function (cssNameFilter) {
      var $ctrl = this;
      var PIN_WIDTH = 14.5;   // percent of the line
      var PIN_HEIGHT = 57;    // pixels
      var SCALE = [[-12, 0], [0, 17], [4, 36], [24, 54], [72, 72], [120, 85]];   // [hours from now, percent]
      var LABELS = { '-12': '12 h late', 0: 'Now', 4: '4 h', 24: '1 day', 72: '3 days', 120: '5 days' };

      function position(hours) {
        if (hours <= SCALE[0][0]) { return 0; }
        for (var i = 1; i < SCALE.length; i++) {
          var a = SCALE[i - 1], b = SCALE[i];
          if (hours <= b[0]) { return a[1] + (hours - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
        }
        return SCALE[SCALE.length - 1][1];
      }

      $ctrl.cssName = cssNameFilter;
      $ctrl.now = position(0);
      $ctrl.ticks = SCALE.map(function (s) { return { label: LABELS[s[0]], at: s[1] }; });

      $ctrl.$onChanges = function () {
        var rowEnds = [];   // where the last pin in each row ends
        $ctrl.pins = $ctrl.tickets.map(function (t) {
          var at = position((t.dueAt - Date.now()) / 3600000);
          var row = 0;
          while (rowEnds[row] !== undefined && rowEnds[row] > at) { row++; }
          rowEnds[row] = at + PIN_WIDTH;
          return { ticket: t, at: at, top: 40 + row * PIN_HEIGHT };
        });
        $ctrl.height = 44 + Math.max(rowEnds.length, 1) * PIN_HEIGHT;
      };
    }]
  });
