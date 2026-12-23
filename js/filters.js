angular.module('supportDesk')

  // "In Progress" -> "in-progress", used for CSS class names
  .filter('cssName', function () {
    return function (value) {
      return (value || '').toLowerCase().replace(/\s+/g, '-');
    };
  })

  // "Priya Nair" -> "PN"
  .filter('initials', function () {
    return function (name) {
      return (name || '').split(' ').map(function (word) { return word.charAt(0); }).join('').slice(0, 2);
    };
  })

  // Makes a value safe to place in a link
  .filter('escapeUrl', function () {
    return function (value) {
      return encodeURIComponent(value);
    };
  })

  // Timestamp -> "Due in 5 hours" or "2 days overdue"
  .filter('dueText', function () {
    return function (dueAt) {
      var minutes = Math.round((dueAt - Date.now()) / 60000);
      var size = Math.abs(minutes);
      var amount, unit;

      if (size < 60) { amount = size; unit = 'minute'; }
      else if (size < 60 * 48) { amount = Math.round(size / 60); unit = 'hour'; }
      else { amount = Math.round(size / 1440); unit = 'day'; }

      var text = amount + ' ' + unit + (amount === 1 ? '' : 's');
      return minutes < 0 ? text + ' overdue' : 'Due in ' + text;
    };
  });
