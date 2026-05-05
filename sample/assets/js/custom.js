$(window).on('load', function () {

    changeWaitingAnimationClasses();

});



$(function () {

    $('.lines .line').on('mouseenter', function () {

        const index = $(this).data('index');

        alert('Hovered line index: ' + index);

    });

});



jQuery(document).ready(function ($) {

    "use strict";



    $('#fullsize-navigation ul li a, #fullsize-navigation .close-btn').click(function () {

        closeNavigationWindow();

    });



    $(document).on('click', '.menu-link', function () {

        console.log('click');

        if ($('.current-spread .t12-menu').length) {

            var element = '.current-spread .t12-menu';

        } else {

            var element = '.is-selected .t12-menu';

        }



        let isVisible = $(element).is(':visible');

        if (isVisible) {

            $(element).animate({

                opacity: 0

            }, 500, function () {

                $(this).hide().css('opacity', '1');

            });

        } else {

            $(element).show();

        }

    });



    window.toggleFullscreen = false;

    $('.eb-action-toggle-fullscreen').click(function () {

        let elem = document.documentElement;



        if (window.toggleFullscreen) {

            if (document.exitFullscreen) {

                document.exitFullscreen();

            } else if (document.mozCancelFullScreen) { /* Firefox */

                document.mozCancelFullScreen();

            } else if (document.webkitExitFullscreen) { /* Chrome, Safari and Opera */

                document.webkitExitFullscreen();

            } else if (document.msExitFullscreen) { /* IE/Edge */

                document.msExitFullscreen();

            }

            window.toggleFullscreen = false;

        } else {

            if (elem.requestFullscreen) {

                elem.requestFullscreen();

            } else if (elem.mozRequestFullScreen) { /* Firefox */

                elem.mozRequestFullScreen();

            } else if (elem.webkitRequestFullscreen) { /* Chrome, Safari and Opera */

                elem.webkitRequestFullscreen();

            } else if (elem.msRequestFullscreen) { /* IE/Edge */

                elem.msRequestFullscreen();

            }

            window.toggleFullscreen = true;

        }

    });



    $(document).on('click', '.sidebar-menu-btn', function () {

        var sidebar = $('.sidebar-content');

        // if (!sidebar.is(':visible')) {

        //  sidebar.show();

        // }



        var that = this;

        sidebar.animate({

            marginLeft: 0

        }, 500, function () {

            $(that).hide();

        });

    });



    $(document).on('click', '.sidebar-close-btn, .sidebar-content a', function () {

        var sidebar = $('.sidebar-content');



        $('.sidebar-menu-btn').show();

        sidebar.animate({

            marginLeft: '-40%'

        }, 500, function () {

        });

    });



    window.triggeredHover = false;

    $(document).on('mouseenter', '.logo-hover', function () {

        var url = $(this).attr('src');

        url = url.replace('.png', '-hover.png');



        $(this).attr('src', url);

        $(this).attr('not-hovered-style', $(this).attr('style'));

        $(this).attr('style', $(this).attr('hovered-style'));



        if ($(this).hasClass('logo-relationship')) {

            if (!window.triggeredHover) {

                window.triggeredHover = true;

                $(".logo-relationship").not(this).trigger("mouseenter");

            }

        }

    });



    $(document).on('mouseleave', '.logo-hover', function () {

        var url = $(this).attr('src');

        url = url.replace('-hover.png', '.png');



        $(this).attr('src', url);

        $(this).attr('style', $(this).attr('not-hovered-style'));



        if ($(this).hasClass('logo-relationship')) {

            if (window.triggeredHover) {

                window.triggeredHover = false;

                $(".logo-relationship").not(this).trigger("mouseleave");

            }

        }

    });

});



function closeNavigationWindow() {

    $('#fullsize-navigation').hide();

    $('#fullsize-navigation ul').removeClass('animated fadeIn');

    $('#fullsize-navigation .close-btn').removeClass('animated fadeIn');

}



function showNavigationWindow() {

    $('#fullsize-navigation').show();

    $('#fullsize-navigation ul').addClass('animated fadeIn');

    $('#fullsize-navigation .close-btn').addClass('animated fadeIn');

}



function changeWaitingAnimationClasses() {

    if ($('.w-animated').length) {

        $('.w-animated').each(function () {

            var classes = $(this).attr('class');

            $(this).removeClass(classes);

            $(this).addClass('w-animated');



            classes = classes.replace('w-animated', 'animated');

            var item = this;

            setTimeout(function () {

                $(item).removeClass('w-animated');

                $(item).addClass(classes);

            }, 10);

        });

    }

}



// function callCounterFunction(bookIndex) {

//     changeWaitingAnimationClasses();



//     if ($('.counter[data-page='+bookIndex+']').length) {

//         $('.counter[data-page='+bookIndex+']').each(function(index) {



//             var elementID = $(this).attr('id'),

//                 elementValue = parseFloat($(this).attr('data-value')),

//                 elementPrefix = $(this).attr('data-prefix'),

//                 elementSuffix = $(this).attr('data-suffix'),

//                 elementDelay  = parseFloat($(this).attr('data-delay'));



//             var delayTime = (typeof elementDelay !== typeof undefined && elementDelay !== false) ? ((elementDelay * 1000) - 500) : 0;

//             setTimeout(function() {

//                 if (elementID && elementValue) {

//                     var counterOptions = {

//                         useEasing: true, 

//                         useGrouping: true, 

//                         separator: ',', 

//                         decimal: '.',

//                         prefix: (typeof elementPrefix !== typeof undefined && elementPrefix !== false) ? elementPrefix : '',

//                         suffix: (typeof elementSuffix !== typeof undefined && elementSuffix !== false) ? elementSuffix : '',

//                     };

//                     var createCounter = new CountUp(elementID, 0, elementValue, 0, 2.5, counterOptions);

//                     if (!createCounter.error) {

//                         createCounter.start();

//                     }

//                 }

//             }, delayTime);

//         });

//     }

// }

function callCounterFunction(bookIndex) {

    changeWaitingAnimationClasses();

    if ($('.counter[data-page=' + bookIndex + ']').length) {

        $('.counter[data-page=' + bookIndex + ']').each(function (index) {

            // debugger;

            var elementID = $(this).attr('id'),

                elementValue = parseFloat($(this).attr('data-value')),

                elementPrefix = $(this).attr('data-prefix'),

                elementSuffix = $(this).attr('data-suffix'),

                elementDelay = parseFloat($(this).attr('data-delay'));



            $(this).html('');



            var delayTime = (typeof elementDelay !== typeof undefined && elementDelay !== false) ? ((elementDelay * 1000) - 500) : 0;

            setTimeout(function () {

                if (elementID && elementValue) {

                    var counterOptions = {

                        useEasing: true,

                        useGrouping: true,

                        separator: ',',

                        decimal: '.',

                        prefix: (typeof elementPrefix !== typeof undefined && elementPrefix !== false) ? elementPrefix : '',

                        suffix: (typeof elementSuffix !== typeof undefined && elementSuffix !== false) ? elementSuffix : '',

                    };

                    var createCounter = new CountUp(elementID, 0, elementValue, 0, 2.5, counterOptions);

                    if (!createCounter.error) {

                        createCounter.start();

                    }

                }

            }, delayTime);

        });

    }

}





jQuery(document).ready(function () {

    const messages = {

        lnleft: 'We craft user-centered brands that resonate deeply.',

        lncenter: 'We design with purpose<br>and emotion, so every<br>experience works<br>beautifully and leaves<br>a lasting impression.',

        lnright: 'Every detail matters —<br>from start to finish,<br>we deliver exceptional results.'

    };



    // Line class order for auto change

    const lineOrder = ['lnleft', 'lncenter', 'lnright'];

    let currentIndex = 1; // Start from center (lncenter)



    // Function to update message and active line

    function setActiveLine(lineClass) {

        $('#message').html(messages[lineClass]);

        $('.line').removeClass('active');

        $('.' + lineClass).addClass('active');

    }



    // Auto change every 4 seconds

    let autoInterval = setInterval(() => {

        currentIndex = (currentIndex + 1) % lineOrder.length;

        setActiveLine(lineOrder[currentIndex]);

    }, 4000);



    // Manual interaction (stops auto if user hovers/clicks)

    jQuery(document).on('mouseover click touchstart', '.line', function () {

        const lineClass = $(this).attr('class')

            .split(/\s+/)

            .find(c => c.startsWith('ln'));

        setActiveLine(lineClass);



        // Reset the index to match current selection

        currentIndex = lineOrder.indexOf(lineClass);



        // Optional: stop auto rotation if user interacts

        //clearInterval(autoInterval);

    });



    // Initial set

    setActiveLine(lineOrder[currentIndex]);



    // $(document).on('mouseenter', '.bar', function () {

    //     const $this = $(this);

    //     const target = parseInt($this.data('target'));

    //     const $counter = $this.find('.counterr');



    //     // Prevent re-trigger

    //     if ($this.hasClass('animated')) return;

    //     $this.addClass('animated');



    //     // Animate height

    //     const finalHeight = target * 4;

    //     $this.css('height', finalHeight + 'px');



    //     // Animate count

    //     let count = 0;

    //     const interval = setInterval(() => {

    //         if (count >= target) {

    //             clearInterval(interval);

    //             $counter.text(target);

    //         } else {

    //             count++;

    //             $counter.text(count);

    //         }

    //     }, 30);

    // });



    // function animateBars() {

    //   $('.bar').each(function () {

    //     const $bar = $(this);



    //     if ($bar.hasClass('animated-done')) return;

    //     $bar.addClass('animated-done');



    //     const targetValue = parseInt($bar.data('target'), 10);

    //     const targetHeight = parseInt($bar.data('height'), 10) || targetValue; // Use data-height if available

    //     const $counter = $bar.find('.counterr');



    //     if (isNaN(targetValue)) return;



    //     const height = targetHeight * 10; // 1 unit = 5px, adjust as needed

    //     $bar.css('height', height + 'px');



    //     let count = 0;

    //     const step = Math.max(1, Math.ceil(targetValue / 40));

    //     const interval = setInterval(() => {

    //       count += step;

    //       if (count >= targetValue) {

    //         count = targetValue;

    //         clearInterval(interval);

    //       }

    //       $counter.text(count);

    //     }, 30);

    //   });

    // }



    // // Wait for fadeInRight animation to finish (~1s + delay if used)

    // $(window).on('load', function () {

    //   setTimeout(() => {

    //     animateBars();

    //   }, 1200); // 1000ms fadeInRight + 200ms delay buffer

    // });



    // (function(){

    //   const $ = jQuery;



    //   // Scale like your original: data-height (or data-target) * 10px

    //   const HEIGHT_SCALE = 10;



    //   function animateBar(bar){

    //     const $bar = $(bar);

    //     const targetValue  = parseInt($bar.data('target'), 10);

    //     const targetHeight = parseInt($bar.data('height'), 10) || targetValue;

    //     const $counter = $bar.find('.counterr');

    //     if (isNaN(targetValue)) return;



    //     // cancel any previous animation

    //     cancelAnim(bar);

    //     $bar.addClass('animating');



    //     // reset visual state

    //     $bar.css('height', '0px');

    //     $counter.text('0');



    //     // kick the height change (transition handles the rise)

    //     requestAnimationFrame(() => {

    //       requestAnimationFrame(() => {

    //         $bar.css('height', (targetHeight * HEIGHT_SCALE) + 'px');

    //       });

    //     });



    //     // requestAnimationFrame counter with easing (easeOutCubic)

    //     const duration = 1200; // ms

    //     const start = performance.now();

    //     function tick(now){

    //       if (!$bar.hasClass('animating')) return; // aborted

    //       const t = Math.min((now - start) / duration, 1);

    //       const eased = 1 - Math.pow(1 - t, 3);

    //       const current = Math.round(targetValue * eased);

    //       $counter.text(current);

    //       if (t < 1) {

    //         const id = requestAnimationFrame(tick);

    //         $bar.data('rafId', id);

    //       } else {

    //         $counter.text(targetValue);

    //         $bar.removeClass('animating');

    //       }

    //     }

    //     const id = requestAnimationFrame(tick);

    //     $bar.data('rafId', id);

    //   }



    //   function resetBar(bar){

    //     const $bar = $(bar);

    //     const $counter = $bar.find('.counterr');

    //     cancelAnim(bar);

    //     $bar.css('height', '0px');

    //     $counter.text('0');

    //   }



    //   function cancelAnim(bar){

    //     const $bar = $(bar);

    //     $bar.removeClass('animating');

    //     const rafId = $bar.data('rafId');

    //     if (rafId) cancelAnimationFrame(rafId);

    //     $bar.removeData('rafId');

    //   }



    //   // IntersectionObserver: animate when visible, reset when out

    //   let io;

    //   function ensureIO(){

    //     if (io) return io;

    //     io = new IntersectionObserver((entries) => {

    //       entries.forEach(entry => {

    //         const el = entry.target;

    //         if (entry.isIntersecting) {

    //           animateBar(el);

    //         } else {

    //           // reset so it can replay next time it re-enters

    //           resetBar(el);

    //         }

    //       });

    //     }, { threshold: 0.35, root: null });

    //     return io;

    //   }



    //   function observeBar(el){

    //     ensureIO().observe(el); // IMPORTANT: pass DOM node, not jQuery object

    //   }



    //   $(function(){

    //     // Observe existing bars

    //     document.querySelectorAll('.bar').forEach(observeBar);



    //     // MutationObserver: observe dynamically added bars (AJAX/runtime)

    //     const mo = new MutationObserver(mutations => {

    //       mutations.forEach(m => {

    //         m.addedNodes.forEach(node => {

    //           if (!(node instanceof HTMLElement)) return;

    //           if (node.matches && node.matches('.bar')) observeBar(node);

    //           node.querySelectorAll && node.querySelectorAll('.bar').forEach(observeBar);

    //         });

    //       });

    //     });

    //     mo.observe(document.body, { childList: true, subtree: true });

    //   });

    // })();



    (function () {

        const $ = jQuery;

        const HEIGHT_SCALE = 6;



        function animateBar(bar, targetValue) {

            const $bar = $(bar);

            const targetHeight = targetValue;

            const $counter = $bar.find('.counterr');

            if (isNaN(targetValue)) return;



            cancelAnim(bar);

            $bar.addClass('animating');



            // reset state

            $bar.css('height', $bar.height() + 'px'); // freeze current height

            $counter.text($counter.text()); // freeze current count



            requestAnimationFrame(() => {

                requestAnimationFrame(() => {

                    $bar.css('height', (targetHeight * HEIGHT_SCALE) + 'px');

                });

            });



            // counter animation

            const duration = 600;

            const start = performance.now();

            const startValue = parseInt($counter.text(), 10) || 0;



            function tick(now) {

                if (!$bar.hasClass('animating')) return;

                const t = Math.min((now - start) / duration, 1);

                const eased = 1 - Math.pow(1 - t, 3);

                const current = Math.round(startValue + (targetValue - startValue) * eased);

                $counter.text(current);

                if (t < 1) {

                    const id = requestAnimationFrame(tick);

                    $bar.data('rafId', id);

                } else {

                    $counter.text(targetValue);

                    $bar.removeClass('animating');

                }

            }

            const id = requestAnimationFrame(tick);

            $bar.data('rafId', id);

        }



        function cancelAnim(bar) {

            const $bar = $(bar);

            $bar.removeClass('animating');

            const rafId = $bar.data('rafId');

            if (rafId) cancelAnimationFrame(rafId);

            $bar.removeData('rafId');

        }



        // Loop animation

        function loopBars() {

            document.querySelectorAll('.bar').forEach(bar => {

                const max = parseInt(bar.dataset.target, 10) || 100;

                const min = Math.max(5, Math.round(max * 0.3)); // at least 30%

                const randomValue = Math.floor(Math.random() * (max - min + 1)) + min;

                animateBar(bar, randomValue);

            });

        }



        $(function () {

            // initial animate

            loopBars();



            // loop every 6 seconds

            setInterval(loopBars, 3000);

        });

    })();





    // jQuery(document).on('click', '.faq-question', function () {

    //      var $item = jQuery(this).closest('.faq-item');



    //     if (!$item.hasClass('active')) {

    //         // Close all

    //         jQuery('.faq-item').removeClass('active');



    //         // Open clicked

    //         $item.addClass('active');

    //     } else {

    //         // Optionally allow collapse on click

    //         $item.removeClass('active');

    //     }

    // });





});



document.addEventListener("DOMContentLoaded", function () {

    function initFAQ() {

        if ($('.faq-item').length === 0) {

            // Retry in 100ms until FAQ exists

            setTimeout(initFAQ, 100);

            return;

        }



        // Show the answer of active FAQ

        $('.faq-item.active').find('.faq-answer').show();



        // Attach click handler

        $(document).on('click', '.faq-question', function () {

            var $item = $(this).closest('.faq-item');

            var $answer = $item.find('.faq-answer');



            if (!$item.hasClass('active')) {

                $('.faq-item').removeClass('active')

                    .find('.faq-answer').stop(true, true).slideUp(300);



                $item.addClass('active');

                $answer.stop(true, true).slideDown(300);

            } else {

                $answer.stop(true, true).slideUp(300, function () {

                    $item.removeClass('active');

                });

            }

        });

    }



    $(document).ready(initFAQ);

});





document.addEventListener('DOMContentLoaded', function () {

    function initMenu() {

        const menuContainer = document.querySelector(".container-page11 .menu-container");

        if (!menuContainer) return; // still not there



        const menuHeader = menuContainer.querySelector(".menu-header");

        const menuItems = menuContainer.querySelector(".menu-items");

        const menuIcon = menuContainer.querySelector(".menu-icon");



        if (!menuHeader || !menuItems || !menuIcon) return;



        // Mobile toggle

        menuHeader.addEventListener("click", function () {

            if (window.innerWidth <= 768) {

                menuItems.classList.toggle("open");

                menuIcon.classList.toggle("open");

            }

        });



        // Desktop auto toggle

        if (window.innerWidth > 768) {

            let isOpen = false;

            setInterval(() => {

                isOpen = !isOpen;

                menuItems.classList.toggle("open", isOpen);

                menuIcon.classList.toggle("open", isOpen);

            }, 4000);

        }



        console.log("Menu initialized ✅");

    }



    // keep checking until it exists

    const menuCheck = setInterval(() => {

        if (document.querySelector(".container-page11 .menu-container")) {

            clearInterval(menuCheck);

            initMenu();

        }

    }, 300);

});



document.addEventListener("DOMContentLoaded", function () {

    // Watch for dynamically added question-toggle elements

    const observer = new MutationObserver(() => {

        const toggles = document.querySelectorAll(".container-page11 .question-toggle");

        if (toggles.length) {

            initQuestions(toggles);

            observer.disconnect(); // stop observing after init

        }

    });



    observer.observe(document.body, { childList: true, subtree: true });



    function initQuestions(toggles) {

        toggles.forEach(toggle => {

            const answerBox = toggle.nextElementSibling; // assuming answer-box follows toggle

            const answerText = answerBox.querySelector(".answer-text");



            if (!answerBox || !answerText) return;



            // Click to toggle (for mobile)

            toggle.addEventListener("click", () => {

                toggle.classList.toggle("active");

                answerBox.classList.toggle("open");

                if (toggle.classList.contains("active")) {

                    answerText.style.opacity = 1;

                    answerBox.style.maxHeight = answerBox.scrollHeight + "px";

                } else {

                    answerText.style.opacity = 0;

                    answerBox.style.maxHeight = "0px";

                }

            });



            // Auto toggle on desktop

            if (window.innerWidth > 768) {

                let isOpen = false;

                setInterval(() => {

                    isOpen = !isOpen;

                    toggle.classList.toggle("active", isOpen);

                    answerBox.classList.toggle("open", isOpen);

                    answerText.style.opacity = isOpen ? 1 : 0;

                    answerBox.style.maxHeight = isOpen ? answerBox.scrollHeight + "px" : "0px";

                }, 5000); // toggle every 4s

            }

        });

    }

});



document.addEventListener("DOMContentLoaded", function () {

    const observer = new MutationObserver((mutations, obs) => {

        const canvas = document.getElementById('myChart');

        if (canvas) {

            const ctx = canvas.getContext('2d');



            const chart = new Chart(ctx, {

                type: 'bar',

                data: {

                    labels: ['Engagement', 'Views', 'Clicks', 'Time spent', 'Industry use', 'Updates'],

                    datasets: [{

                        label: 'Votes',

                        data: [150, 230, 270, 210, 245, 105],

                        borderWidth: 1,

                        backgroundColor: [

                            '#111111',

                            '#FBC02D',

                            '#64B5F6',

                            '#FBC02D',

                            '#FF9800',

                            '#FFD54F'

                        ]

                    }]

                },

                options: {

                    responsive: true,

                    animation: {

                        duration: 1000, // smooth animation

                        easing: 'easeInOutQuad'

                    },

                    plugins: {

                        legend: { display: false },

                        tooltip: {

                            bodyFont: {

                                size: 18,       // ✅ increase the main tooltip text

                                weight: 'bold'  // optional

                            },

                            titleFont: {

                                size: 18,       // ✅ increase title text

                                weight: 'bold'

                            },

                            padding: 10,       // optional: increase tooltip padding

                        }

                    },

                    scales: {
                        x: {
                            display: false, // ✅ completely hide horizontal labels and axis
                            grid: {
                                display: false // remove vertical grid lines
                            },
                            ticks: {
                                font: {
                                    size: 18
                                }
                            }
                        },

                        y: {
                            min: 50,
                            max: 300,
                            ticks: { stepSize: 50 },
                            grid: {
                                drawBorder: false, // remove y-axis line
                                color: '#ccc'
                            },
                            border: {
                                display: false
                            }
                        }

                    }

                }

            });



            // Loop animation: make bars go up and down

            // let increasing = true;

            // setInterval(() => {

            //     chart.data.datasets[0].data = chart.data.datasets[0].data.map((value) => {

            //         const delta = Math.floor(Math.random() * 20); // random fluctuation

            //         return increasing ? value + delta : value - delta;

            //     });

            //     chart.update();

            //     increasing = !increasing; // alternate up & down

            // }, 1000);



            // obs.disconnect(); // stop watching

        }

    });



    observer.observe(document.body, { childList: true, subtree: true });

});



document.addEventListener("DOMContentLoaded", function () {

    const observer = new MutationObserver(() => {

        const canvas = document.getElementById('myChart1');

        if (canvas) {

            const ctx = canvas.getContext('2d');



            // Base data (original stable values)

            const baseData = [90, 150, 120, 210, 265];



            const chart = new Chart(ctx, {

                type: 'line',

                data: {

                    labels: ['Engagement', 'Views', 'Clicks', 'Time spent', 'Industry use'],

                    datasets: [{

                        label: 'Metrics',

                        data: [...baseData], // copy

                        borderColor: '#000',

                        backgroundColor: [

                            '#4a79ff',

                            '#f8c84d',

                            '#000000',

                            '#ffa800',

                            '#f8c84d'

                        ],

                        pointBackgroundColor: [

                            '#4a79ff',

                            '#f8c84d',

                            '#000000',

                            '#ffa800',

                            '#f8c84d'

                        ],

                        pointRadius: 12,

                        fill: false,

                        tension: 0.4,

                        borderWidth: 2

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    animation: {

                        duration: 800,

                        easing: 'easeInOutQuad'

                    },

                    scales: {

                        x: {

                            display: false,

                            grid: {

                                display: false  // ✅ removes vertical grid lines

                            },

                            ticks: {

                                font: {

                                    size: 20,            // ✅ increase text size

                                },

                            },

                        },

                        

                        y: {

                            min: 50,

                            max: 300,

                            ticks: { stepSize: 50 },

                            grid: {

                                drawBorder: false,   // removes Y-axis line

                                color: '#ccc'        // horizontal grid lines color

                            },

                            border: {

                                display: false       // ✅ ensure Y-axis border line is gone

                            }

                        }

                    },

                    plugins: {

                        legend: { display: false },

                        tooltip: {

                            bodyFont: {

                                size: 20,       // ✅ increase the main tooltip text

                                weight: 'bold'  // optional

                            },

                            titleFont: {

                                size: 20,       // ✅ increase title text

                                weight: 'bold'

                            },

                            padding: 10,       // optional: increase tooltip padding

                        }

                    }

                }

            });



            // Make dots bounce up/down around base values

            // let direction = 1;

            // setInterval(() => {

            //     chart.data.datasets[0].data = baseData.map((val) => {

            //         const offset = Math.random() * 10 * direction; // move 0–10px

            //         return val + offset;

            //     });

            //     chart.update();

            //     direction *= -1; // flip direction (up/down)

            // }, 1200);



            // observer.disconnect();

        }

    });



    observer.observe(document.body, { childList: true, subtree: true });

});



document.addEventListener("DOMContentLoaded", function () {

    const observer = new MutationObserver(() => {

        const canvas = document.getElementById('myChart2');

        if (canvas) {

            const ctx = canvas.getContext('2d');

            const chart = new Chart(ctx, {

                type: 'pie',

                data: {

                    labels: ['Time spent', 'Engagement', 'Clicks'],

                    datasets: [{

                        data: [30, 58, 12],

                        backgroundColor: [

                            '#1e1c1c',

                            '#f8c84d',

                            '#4a79ff'

                        ],

                        borderWidth: 0

                    }]

                },

                options: {

                    responsive: true,

                    animation: false, // disable built-in animation for smoother control

                    plugins: {

                        legend: { display: false },

                        tooltip: {

                            bodyFont: {

                                size: 20,       // ✅ increase the main tooltip text

                                weight: 'bold'  // optional

                            },

                            titleFont: {

                                size: 20,       // ✅ increase title text

                                weight: 'bold'

                            },

                            padding: 10,       // optional: increase tooltip padding

                        },

                        datalabels: {

                            color: function (context) {

                                const bgColor = context.dataset.backgroundColor[context.dataIndex];

                                // return black if yellow slice, else white

                                return bgColor === '#f8c84d' ? '#000' : '#fff';

                            },

                            formatter: (value, ctx) => ctx.chart.data.labels[ctx.dataIndex],

                            font: {

                                size: 20

                            }

                        }

                    }

                },

                plugins: [ChartDataLabels]

            });



            // Pulse effect

            // let growing = true;

            // setInterval(() => {

            //     let data = chart.data.datasets[0].data;



            //     // increase/decrease the first slice as a demo (you can loop all slices if needed)

            //     if (growing) {

            //         data[0] += 1;

            //         data[1] -= 0.5;

            //         data[2] -= 0.5;

            //     } else {

            //         data[0] -= 1;

            //         data[1] += 0.5;

            //         data[2] += 0.5;

            //     }



            //     // toggle direction when hitting bounds

            //     if (data[0] > 75) growing = false;

            //     if (data[0] < 55) growing = true;



            //     chart.update();

            // }, 500);



            // observer.disconnect(); // stop watching

        }

    });



    observer.observe(document.body, { childList: true, subtree: true });

});





document.addEventListener("DOMContentLoaded", function () {

    let currentIndex = 0;



    function showImage(index) {

        const $images = $(".gallery-page9 .slideimage");

        $images.removeClass("active").hide();

        $images.eq(index).addClass("active").fadeIn();

    }



    function changeSlide(direction) {

        const $images = $(".gallery-page9 .slideimage");

        currentIndex += direction;

        if (currentIndex < 0) currentIndex = $images.length - 1;

        if (currentIndex >= $images.length) currentIndex = 0;

        showImage(currentIndex);

    }



    // Navigation image clicks

    $(document).on("click", ".gallery-page9 .next", function () {

        changeSlide(1);

    });



    $(document).on("click", ".gallery-page9 .prev", function () {

        changeSlide(-1);

    });



    // Keyboard support

    $(document).on("keydown", function (e) {

        if (e.key === "ArrowLeft") changeSlide(-1);

        if (e.key === "ArrowRight") changeSlide(1);

    });



    // Initial

    showImage(currentIndex);



    function randomPop() {

        const $arrows = $(".navigation-sec img");

        const $arrow = $arrows.eq(Math.floor(Math.random() * $arrows.length));



        $arrow.addClass("pop");



        // remove class after animation ends

        setTimeout(() => {

            $arrow.removeClass("pop");

        }, 700);

    }



    // trigger pop every 4 seconds

    setInterval(randomPop, 4000);

});





jQuery(document).ready(function ($) {

    let currentIndex = 0;

    let items = [];



    // Open popup on gallery item click (delegated for runtime-loaded elements)

    $(document).on("click", ".gallary-grid-page8 .gallery-item", function () {

        items = $(".gallary-grid-page8 .gallery-item"); // refresh items each time

        currentIndex = items.index(this);

        openPopup($(this));

    });



    // Close popup

    $(document).on("click", ".popup-page8 .close-btn", function () {

        $("#popup").fadeOut();

    });



    // Close popup when clicking outside the content

    $(document).on("click", "#popup", function (e) {

        if ($(e.target).is("#popup")) {   // only if background clicked

            $("#popup").fadeOut();

        }

    });



    // Previous button

    $(document).on("click", ".popup-page8 .prev-btn", function () {

        currentIndex = (currentIndex - 1 + items.length) % items.length;

        openPopup($(items[currentIndex]));

    });



    // Next button

    $(document).on("click", ".popup-page8 .next-btn", function () {

        currentIndex = (currentIndex + 1) % items.length;

        openPopup($(items[currentIndex]));

    });



    // Function to open popup with details

    function openPopup($item) {

        $("#popup-img").attr("src", $item.data("img"));

        $("#popup-title").text($item.data("title"));

        $("#popup-price").text($item.data("price"));

        $("#popup-description").text($item.data("description"));

        $("#popup").fadeIn().css("display", "flex");

    }

});





$(document).on("submit", "#ebrochureForm", function (e) {

    e.preventDefault();

    const form = this;

    const formData = new FormData(form);



    fetch("send_email.php", {

        method: "POST",

        body: formData

    })

        .then(response => response.json()) // <-- we'll return JSON from PHP

        .then(data => {

            // Fill popup content

            $("#thankyouTitle1").text(data.title1);

            $("#thankyouTitle2").text(data.title2);

            $("#thankyouDescription").text(data.description);

            $("#thankyouBtn").attr("href", data.btnLink).text(data.btnText);



            // Show popup

            $("#thankyouPopup").fadeIn().css("display", "flex");

            form.reset();

        })

        .catch(error => {

            console.error("Error:", error);

            $("#thankyouTitle1").text("❌ Error");

            $("#thankyouTitle2").text("");

            $("#thankyouDescription").text("There was a problem sending your form.");

            $("#thankyouBtn").attr("href", "#").text("Close");

            $("#thankyouPopup").fadeIn().css("display", "flex");

        });

});



// Close popup

$(document).on("click", ".close-thankyou", function () {

    $("#thankyouPopup").fadeOut();

});



// Close when clicking outside content

$(document).on("click", "#thankyouPopup", function (e) {

    if ($(e.target).is("#thankyouPopup")) {

        $(this).fadeOut();

    }

});



// document.addEventListener("DOMContentLoaded", function () {

//      function initExamplesAnimation() {

//                             var canvas = document.getElementById("home_canvas");

//                             var anim_container = document.getElementById("home_animation_container");

//                             var dom_overlay_container = document.getElementById("home_dom_overlay_container");

//                             var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE"); // <- replace with ID from JS file

//                             var lib = comp.getLibrary();

//                             var loader = new createjs.LoadQueue(false);



//                             loader.addEventListener("fileload", function(evt) { handleFileLoad(evt, comp); });

//                             loader.addEventListener("complete", function(evt) { handleExamplesComplete(evt, comp); });

//                             loader.loadManifest(lib.properties.manifest);



//                             function handleFileLoad(evt, comp) {

//                                 var images = comp.getImages();

//                                 if (evt && (evt.item.type == "image")) { images[evt.item.id] = evt.result; }

//                             }



//                             function handleExamplesComplete(evt, comp) {

//                                 var lib = comp.getLibrary();

//                                 var ss = comp.getSpriteSheet();

//                                 var queue = evt.target;

//                                 var ssMetadata = lib.ssMetadata;



//                                 for (i = 0; i < ssMetadata.length; i++) {

//                                     ss[ssMetadata[i].name] = new createjs.SpriteSheet({

//                                         "images": [queue.getResult(ssMetadata[i].name)],

//                                         "frames": ssMetadata[i].frames

//                                     });

//                                 }



//                                 var exportRoot = new lib.HomeIllustration2_730x730(); // <- class from your JS

//                                 var stage = new lib.Stage(canvas);

//                                 stage.addChild(exportRoot);

//                                 createjs.Ticker.framerate = lib.properties.fps;

//                                 createjs.Ticker.addEventListener("tick", stage);



//                                 // ✅ Make responsive

//                                 AdobeAn.makeResponsive(true, 'both', true, 1, [canvas, anim_container, dom_overlay_container]);

//                                 AdobeAn.compositionLoaded(lib.properties.id);

//                             }

//                         }



//                         window.addEventListener("load", initExamplesAnimation);

// });





// document.addEventListener("DOMContentLoaded", function () {

//      function initExamplesAnimation() {

//                             var canvas = document.getElementById("page2_canvas");

//                             var anim_container = document.getElementById("page2_animation_container");

//                             var dom_overlay_container = document.getElementById("page2_dom_overlay_container");

//                             var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE"); // <- replace with ID from JS file

//                             var lib = comp.getLibrary();

//                             var loader = new createjs.LoadQueue(false);



//                             loader.addEventListener("fileload", function(evt) { handleFileLoad(evt, comp); });

//                             loader.addEventListener("complete", function(evt) { handleExamplesComplete(evt, comp); });

//                             loader.loadManifest(lib.properties.manifest);



//                             function handleFileLoad(evt, comp) {

//                                 var images = comp.getImages();

//                                 if (evt && (evt.item.type == "image")) { images[evt.item.id] = evt.result; }

//                             }



//                             function handleExamplesComplete(evt, comp) {

//                                 var lib = comp.getLibrary();

//                                 var ss = comp.getSpriteSheet();

//                                 var queue = evt.target;

//                                 var ssMetadata = lib.ssMetadata;



//                                 for (i = 0; i < ssMetadata.length; i++) {

//                                     ss[ssMetadata[i].name] = new createjs.SpriteSheet({

//                                         "images": [queue.getResult(ssMetadata[i].name)],

//                                         "frames": ssMetadata[i].frames

//                                     });

//                                 }



//                                 var exportRoot = new lib.Page2Illustration_730x730(); // <- class from your JS

//                                 var stage = new lib.Stage(canvas);

//                                 stage.addChild(exportRoot);

//                                 createjs.Ticker.framerate = lib.properties.fps;

//                                 createjs.Ticker.addEventListener("tick", stage);



//                                 // ✅ Make responsive

//                                 AdobeAn.makeResponsive(true, 'both', true, 1, [canvas, anim_container, dom_overlay_container]);

//                                 AdobeAn.compositionLoaded(lib.properties.id);

//                             }

//                         }



//                         window.addEventListener("load", initExamplesAnimation);

// });

// document.addEventListener("DOMContentLoaded", function () {

//     function initAdobeAnimation(container) {

//         var canvas = container.querySelector("canvas");

//         var overlay = container.querySelector(".animation_dom_container");

//         var anim_container = document.getElementById("home_animation_container");

//         var exportClassName = container.getAttribute("data-animation");

//         var compId = container.getAttribute("data-comp");



//         if (!canvas || !overlay || !exportClassName || !compId) return;



//         var comp = AdobeAn.getComposition(compId);

//         var lib = comp.getLibrary();

//         var loader = new createjs.LoadQueue(false);



//         loader.on("fileload", e => handleFileLoad(e, comp));
//         loader.on("complete", e => handleComplete(e, comp));
//         loader.loadManifest(lib.properties.manifest);



//         function handleFileLoad(evt, comp) {
//         var images = comp.getImages();
//         if (evt.item.type === "image") images[evt.item.id] = evt.result;
//     }

//     function handleComplete(evt, comp) {
//         var lib = comp.getLibrary();
//         var ss = comp.getSpriteSheet();
//         var queue = evt.target;

//         lib.ssMetadata.forEach(meta => {
//             ss[meta.name] = new createjs.SpriteSheet({
//                 images: [queue.getResult(meta.name)],
//                 frames: meta.frames
//             });
//         });

//         exportRoot = new lib[exportClassName]();
//         stage = new lib.Stage(canvas);

//         stage.addChild(exportRoot);
//         createjs.Ticker.framerate = lib.properties.fps;
//         createjs.Ticker.on("tick", stage);

//         resizeCanvas();
//         window.addEventListener("resize", resizeCanvas);

//         AdobeAn.compositionLoaded(lib.properties.id);
//     }

    
//     function resizeCanvas() {
//         var lib = AdobeAn.getComposition(compId).getLibrary();

//         let containerWidth = anim_container.offsetWidth;
//         let scale = containerWidth / lib.properties.width;
//         let newHeight = lib.properties.height * scale;
//         let ratio = window.devicePixelRatio || 1;

//         canvas.width = containerWidth * ratio;
//         canvas.height = newHeight * ratio;
//         canvas.style.width = containerWidth + "px";
//         canvas.style.height = newHeight + "px";

//         anim_container.style.height = newHeight + "px";
//         overlay.style.height = newHeight + "px";

//         stage.scaleX = stage.scaleY = scale * ratio;
//         stage.update();
//     }

//     }



//     // ✅ Run for ALL animation containers

//     window.addEventListener("load", function () {

//         document.querySelectorAll(".animation_container[data-animation]").forEach(function (container) {

//             initAdobeAnimation(container);

//         });

//     });

// });



      (function () {
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function waitForElements() {
        const container = document.getElementById("page2_animation_container");
        const canvasEl = document.getElementById("page2_canvas");

        if (container && canvasEl && container.offsetWidth > 0) {
            initHomeHeroAnimation();
        } else {
            setTimeout(waitForElements, 100); // Try again after 100ms
        }
    }

    function initHomeHeroAnimation() {
        canvas = document.getElementById("page2_canvas");
        anim_container = document.getElementById("page2_animation_container");
        dom_overlay_container = document.getElementById("page2_dom_overlay_container");

        var comp = AdobeAn.getComposition("PAGE2_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.Page2Illustration_730x730();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        setTimeout(resizeCanvas, 50);
        setTimeout(resizeCanvas, 150);
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        if (!anim_container) return; // prevent crash if dynamic element not ready

        var comp = AdobeAn.getComposition("PAGE2_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        if (stage) {
            stage.scaleX = stage.scaleY = scale * ratio;
            stage.update();
        }
    }

    waitForElements();
})();


  (function () {
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function waitForElements() {
        const container = document.getElementById("homehero_animation_container");
        const canvasEl = document.getElementById("homehero_canvas");

        if (container && canvasEl && container.offsetWidth > 0) {
            initHomeHeroAnimation();
        } else {
            setTimeout(waitForElements, 100); // Try again after 100ms
        }
    }

    function initHomeHeroAnimation() {
        canvas = document.getElementById("homehero_canvas");
        anim_container = document.getElementById("homehero_animation_container");
        dom_overlay_container = document.getElementById("homehero_dom_overlay_container");

        var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.HomeIllustration2_730x730();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        setTimeout(resizeCanvas, 50);
        setTimeout(resizeCanvas, 150);
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        if (!anim_container) return; // prevent crash if dynamic element not ready

        var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE");
        var lib = comp.getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        if (stage) {
            stage.scaleX = stage.scaleY = scale * ratio;
            stage.update();
        }
    }

    waitForElements();
})();

  (function () {
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function waitForElements() {
        const container = document.getElementById("page5_animation_container");
        const canvasEl = document.getElementById("page5_canvas");

        if (container && canvasEl && container.offsetWidth > 0) {
            initHomeHeroAnimation();
        } else {
            setTimeout(waitForElements, 100); // Try again after 100ms
        }
    }

    function initHomeHeroAnimation() {
        canvas = document.getElementById("page5_canvas");
        anim_container = document.getElementById("page5_animation_container");
        dom_overlay_container = document.getElementById("page5_dom_overlay_container");

        var comp = AdobeAn.getComposition("PAGE5_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.Page5Illustration_730x730();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        setTimeout(resizeCanvas, 50);
        setTimeout(resizeCanvas, 150);
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        if (!anim_container) return; // prevent crash if dynamic element not ready

        var comp = AdobeAn.getComposition("PAGE5_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        if (stage) {
            stage.scaleX = stage.scaleY = scale * ratio;
            stage.update();
        }
    }

    waitForElements();
})();

 (function () {
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function waitForElements() {
        const container = document.getElementById("page6_animation_container");
        const canvasEl = document.getElementById("page6_canvas");

        if (container && canvasEl && container.offsetWidth > 0) {
            initHomeHeroAnimation();
        } else {
            setTimeout(waitForElements, 100); // Try again after 100ms
        }
    }

    function initHomeHeroAnimation() {
        canvas = document.getElementById("page6_canvas");
        anim_container = document.getElementById("page6_animation_container");
        dom_overlay_container = document.getElementById("page6_dom_overlay_container");

        var comp = AdobeAn.getComposition("PAGE6_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.Page6Illustration_730x730();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        setTimeout(resizeCanvas, 50);
        setTimeout(resizeCanvas, 150);
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        if (!anim_container) return; // prevent crash if dynamic element not ready

        var comp = AdobeAn.getComposition("PAGE6_ILLUSTRATION_730x730");
        var lib = comp.getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        if (stage) {
            stage.scaleX = stage.scaleY = scale * ratio;
            stage.update();
        }
    }

    waitForElements();
})();