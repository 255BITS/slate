(function (global) {

  var $global = $(global);
  var content, darkBox, searchResults;
  var highlightOpts = { element: 'span', className: 'search-highlight' };

  var index;

  // Used for both the page text and the search box, so that words match
  var pipeline = new lunr.Pipeline();
  pipeline.add(lunr.trimmer, lunr.stopWordFilter);

  $(populate);
  $(bind);

  function populate() {
    var builder = new lunr.Builder();

    builder.ref('id');
    builder.field('title', { boost: 10 });
    builder.field('body');
    builder.pipeline = pipeline;

    $('h1, h2').each(function() {
      var title = $(this);
      var body = title.nextUntil('h1, h2');
      builder.add({
        id: title.prop('id'),
        title: title.text(),
        body: body.text()
      });
    });

    index = builder.build();
  }

  // Finds the sections that contain every word, or a word that starts with it
  function find(text) {
    var words = pipeline.run(lunr.tokenizer(text)).map(String).filter(Boolean);
    if (!words.length) return [];

    return index.query(function(query) {
      words.forEach(function(word) {
        query.term(word, {
          presence: lunr.Query.presence.REQUIRED,
          wildcard: lunr.Query.wildcard.TRAILING
        });
      });
    });
  }

  function bind() {
    content = $('.content');
    darkBox = $('.dark-box');
    searchResults = $('.search-results');

    $('#input-search').on('keyup', search);
  }

  function search(event) {
    unhighlight();
    searchResults.addClass('visible');

    // ESC clears the field
    if (event.keyCode === 27) this.value = '';

    if (this.value) {
      var results = find(this.value).filter(function(r) {
        return r.score > 0.0001;
      });

      if (results.length) {
        searchResults.empty();
        $.each(results, function (index, result) {
          searchResults.append("<li><a href='#" + result.ref + "'>" + $('#'+result.ref).text() + "</a></li>");
        });
        highlight.call(this);
      } else {
        searchResults.html('<li></li>');
	$('.search-results li').text('No Results Found for "' + this.value + '"');
      }
    } else {
      unhighlight();
      searchResults.removeClass('visible');
    }
  }

  function highlight() {
    if (this.value) content.highlight(this.value, highlightOpts);
  }

  function unhighlight() {
    content.unhighlight(highlightOpts);
  }

})(window);
