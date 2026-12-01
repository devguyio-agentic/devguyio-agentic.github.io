(function () {
  'use strict';

  var GIST_ID_RE = /^[0-9a-fA-F]+$/;

  function showMainPage() {
    document.getElementById('main').classList.remove('hide');
    document.getElementById('loading').classList.add('hide');
  }

  // Errors are built with textContent: no markup from the query string
  // or the API ever reaches innerHTML.
  function showError(message) {
    showMainPage();
    var box = document.getElementById('alert-box');
    var div = document.createElement('div');
    div.className = 'error';
    div.textContent = message;
    box.appendChild(div);
  }

  function render(content) {
    document.getElementById('loading').classList.add('hide');
    document.getElementById('main').classList.add('hide');
    var frame = document.getElementById('frame');
    frame.classList.remove('hide');
    // Sandboxed frame, allow-scripts without allow-same-origin: the gist
    // content runs on a null origin and cannot touch this page's origin.
    frame.srcdoc = content;
  }

  function submit(event) {
    event.preventDefault();
    var gistId = document.getElementById('gist_id').value.trim();
    var fileName = document.getElementById('file_name').value.trim();
    var query = gistId;
    if (fileName) {
      query += '/' + encodeURIComponent(fileName);
    }
    location.search = query;  // page will be refreshed
  }

  document.getElementById('form').addEventListener('submit', submit);

  // 1. check query string
  var query = location.search.substring(1);
  if (query.length === 0) {
    showMainPage();
    return;
  }

  // 2. get gist id and file name
  query = query.split('/');
  var gistId = query[0];
  var fileName = decodeURIComponent(query[1] || '');

  // 3. validate gist id before building the API URL
  if (!GIST_ID_RE.test(gistId)) {
    showError('Invalid gist id: ' + gistId);
    return;
  }

  // 4. remember input values for the landing page
  document.getElementById('gist_id').value = gistId;
  document.getElementById('file_name').value = fileName;

  // 5. fetch data
  fetch('https://api.github.com/gists/' + gistId, {
    headers: { 'Accept': 'application/vnd.github+json' }
  })
    .then(function (res) {
      return res.json().then(function (body) {
        if (res.status === 200) {
          return body;
        }
        throw new Error('Gist ' + gistId + ': ' + (body.message || ('HTTP ' + res.status)));
      });
    })
    .then(function (info) {
      if (fileName === '') {
        for (var file in info.files) {
          // index.html or the first file
          if (fileName === '' || file === 'index.html') {
            fileName = file;
          }
        }
      }

      if (!Object.prototype.hasOwnProperty.call(info.files, fileName)) {
        throw new Error('File "' + fileName + '" does not exist');
      }

      render(info.files[fileName].content);
    })
    .catch(function (err) {
      showError(err.message || 'Failed to load gist');
    });
})();
