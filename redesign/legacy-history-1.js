
  jQuery.noConflict()(function ($) {
    $('#swiper').imagesLoaded(function () {
      var swiper = new Swiper('#swiper', {
        pagination: '.swiper-pagination',
        paginationClickable: true,
        nextButton: '.swiper-button-next',
        prevButton: '.swiper-button-prev',
        spaceBetween: 30,
        speed: 300,
        loop: true
      });
    });

    $('#collage .vl-collage-inner').collagePlus({
      'allowPartialLastRow': false,
      'direction': 'vertical',
      'targetHeight': 340,
    });



    $("#typed").typed({
      stringsElement: $("#typed").find("#typed-strings"),
      typeSpeed: 70,
      backDelay: 2000,
      showCursor: true,
      startDelay: 0,
      shuffle: false,
      loop: true,
      contentType: "html", // or text
      loopCount: true,
    });


  });
