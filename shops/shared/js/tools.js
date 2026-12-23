/* The two free server tools. Everything runs in the visitor's tab and nothing is sent. */
(function () {
  'use strict';
  var CHECKS = ['Record the current version and configuration', 'Check dependencies and licences', 'Test a backup restore away from production', 'Confirm minimum access and remove temporary permissions',
    'Rehearse the update on a test server', 'Verify startup, logs and key player actions', 'Document the rollback steps and decision owner', 'Plan a maintenance window and a post-release check'];
  // One name per line, with a colon before what it needs. Returns the names in a safe start order.
  function order(text, part) {
    var needs = new Map(), busy = new Set(), ready = new Set(), list = [];
    var valid = function (s) { return /^[A-Za-z0-9_.-]{1,80}$/.test(s); };
    text.split(/\r?\n/).filter(function (s) { return s.trim(); }).forEach(function (line) {
      var parts = line.split(':').map(function (s) { return s.trim(); });
      var deps = parts[1] ? parts[1].split(',').map(function (s) { return s.trim(); }) : [];
      if (!valid(parts[0]) || parts.length > 2 || !deps.every(valid)) throw Error('Use names with letters, digits, dots, underscores or hyphens. Separate dependencies with commas.');
      if (needs.has(parts[0])) throw Error('Listed twice: ' + parts[0]);
      needs.set(parts[0], deps);
    });
    if (!needs.size || needs.size > 300) throw Error('Enter between 1 and 300 ' + part + 's.');
    function visit(name, path) {
      if (ready.has(name)) return;
      if (busy.has(name)) throw Error('These need each other: ' + path.concat(name).join(' → '));
      if (!needs.has(name)) throw Error('Missing ' + part + ': ' + name + ' (needed by ' + path[path.length - 1] + ')');
      busy.add(name);
      needs.get(name).forEach(function (d) { visit(d, path.concat(name)); });
      busy.delete(name); ready.add(name); list.push(name);
    }
    needs.forEach(function (_, name) { visit(name, []); });
    return list;
  }
  window.TOOLS = { checks: CHECKS, order: order };
})();
