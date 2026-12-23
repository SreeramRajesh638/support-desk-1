// Dark or light theme, remembered in the browser. The colours are in css/style.css.
angular.module('supportDesk')
  .factory('ThemeService', ['$document', '$window', function ($document, $window) {
    var STORAGE_KEY = 'supportDesk.theme';
    var theme = { name: 'dark' };

    try {
      if ($window.localStorage.getItem(STORAGE_KEY) === 'light') { theme.name = 'light'; }
    } catch (e) { /* storage blocked: use dark */ }

    function apply() {
      $document[0].documentElement.setAttribute('data-theme', theme.name);
    }

    theme.toggle = function () {
      theme.name = theme.name === 'dark' ? 'light' : 'dark';
      apply();
      try { $window.localStorage.setItem(STORAGE_KEY, theme.name); } catch (e) { /* not remembered */ }
    };

    apply();
    return theme;
  }]);
