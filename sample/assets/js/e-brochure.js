

    Number.prototype.pad = function (size) {

        var s = String(this);

        while (s.length < (size || 2)) { s = "0" + s; }

        return s;

    }



    jQuery(document).ready(function($) {



		var $d = $(document),

			$b = $('body');





        function aoSidebar(toggle) {

            return toggle.closest('.ao-sidebar');

        }



        $d.on('click', '.ao-sidebar-toggle, .ao-sidebar-overlay', function() {

            var toggle = $(this);

            var sidebar = aoSidebar(toggle);

            var sidebarOpen = ('true' == sidebar.attr('data-open'));

            sidebar.attr('data-open', !sidebarOpen);

        });



        $d.on('click', '.ao-sidebar-link', function() {

            var toggle = $(this);

            var sidebar = aoSidebar(toggle);

            sidebar.attr('data-open', 'false');

        });

        









		$d.on('click', '.responsive-nav-toggle', function() { 

			$('.eb-page-htmlContainer').toggleClass('nav-open'); 

		});

         

		$d.on('click', '.responsive-nav-dismiss', function() { 

			

			$('.eb-page-htmlContainer').removeClass('nav-open'); 

		});



         

        $d.on('click', '.responsive-nav-close', function() { 

            

            $('.eb-page-htmlContainer').removeClass('nav-open'); 

        });

		

        

			



		// Overlay

		var ebOverlay = $('#ebOverlay');



		window.showOverlay = function(customClass) {

    		customClass = (customClass) ? customClass : false;

    		if(customClass) ebOverlay.addClass(customClass);

			$d.trigger('eb-overlay-show');

		};



		window.hideOverlay = function(customClass) {

    		customClass = (customClass) ? customClass : false;

    		if(customClass) ebOverlay.removeClass(customClass);

			$d.trigger('eb-overlay-hide');

		};



		ebOverlay.on('click', function(e) {

			e.preventDefault();

			hideOverlay();

		});



		$d.on('eb-overlay-show', function() {

			$b.addClass('eb-overlay-visible');

			$d.trigger('eb-overlay-shown');

		});



		$d.on('eb-overlay-hide', function() {

			$b.removeClass('eb-overlay-visible');

			$d.trigger('eb-overlay-hidden');

		});





        // traget=_blank links

		$d.on('click', '[target="_blank"]', function(e) {

    		// 2020-10 Events tracking - OK

            gtag('event', 'Click', { 'event_category' : 'Link click', 'event_action' : 'Click', 'event_label' : 'External Link - ' + $(this).attr('href') +' - Page ' + eBrochure.Book.rightIndex});

		});



        // mailto links

		$d.on('click', '[href^="mailto:"]', function(e) {

    		// 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Link click', 'event_action' : 'Click', 'event_label' : 'Mail Link - ' + $(this).attr('href') +' - Page ' + eBrochure.Book.rightIndex});

		});



        // mailto links

        $d.on('click', '[href^="tel:"]', function(e) {

            // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Link click', 'event_action' : 'Click', 'event_label' : 'Phone Link - ' + $(this).attr('href') +' - Page ' + eBrochure.Book.rightIndex});

        });



        // share links

		$d.on('click', '.eb-share', function(e) {

    		// 2020-10 Events tracking - OK

            gtag('event', 'Click', { 'event_category' : 'Share', 'event_action' : 'Click', 'event_label' : 'Share - ' + $(this).data('platform') +' - Page ' + eBrochure.Book.rightIndex});

		});

        $d.on('click', '.download-pdf', function(e) {

            // 2020-10 Events tracking - OK

            gtag('event', 'Click', { 'event_category' : 'Download', 'event_action' : 'Click', 'event_label' : 'Download PDF - Page ' + eBrochure.Book.rightIndex});

        });






        // Photo Galleries



        $d.on('click', '.eb-photo-gallery', function(e) {

            e.preventDefault();



            var gallery = $(this).data('gallery');

            var images = Number($(this).data('images'));

            var galleryImages = [];



            for (var i = 1; i <= images; i++) {

                var imgStr = i.pad(3);

                galleryImages.push('assets-additional/galleries/gallery-' + gallery + '-' + imgStr + '.jpg');

            }



            // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Gallery', 'event_action' : 'Open', 'event_label' : 'Open Photo Gallery - Page ' + eBrochure.Book.rightIndex});




            Fresco.show(galleryImages);



        });



        // Videos



        $d.on('click', '.eb-video', function (e) {

            e.preventDefault();



            var videoURL = $(this).attr('href'),

                videoTitle = $(this).attr('title');



             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Video', 'event_action' : 'Open', 'event_label' : 'Video - ' + videoURL + ' - Page ' + eBrochure.Book.rightIndex});




            Fresco.show({

                url: videoURL,

                options: {

                    width: 1000,

                    height: 562,

                    youtube: { autoplay: 1 }

                }

            });



            stopAllAudio();



        });







        // Send to friend

        $('#sendToFriendModal').on('shown.bs.modal', function () {

             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Share', 'event_action' : 'Open', 'event_label' : 'SendtoFriend Open Modal - Page ' + eBrochure.Book.rightIndex});

        });



        //Reload send to friend iframe on modal close

        $('#sendToFriendModal').on('hidden.bs.modal', function () {

            //document.getElementById('sendtofriend-iframe').contentWindow.location.reload();

            

            //force reload across servers. Should work live, but for local testing this also works

            document.getElementById('sendtofriend-iframe').src += '';

        });



        // Global menu share tracking

        $('#ebTOC').click(function() {

             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'TOC Open - Page ' + eBrochure.Book.rightIndex});


        });

        $('a.close-btn').click(function() {

             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'TOC Close - Page ' + eBrochure.Book.rightIndex});


        });



        $('#ebShare').on('show.bs.dropdown', function() {

             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Share', 'event_action' : 'Click', 'event_label' : 'Share Open - Page ' + eBrochure.Book.rightIndex});

        });













    });

