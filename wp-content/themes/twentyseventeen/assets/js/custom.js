const swiper = new Swiper('.experience-slider', {
  loop: true,
  spaceBetween: 20, // adjust spacing as needed
  navigation: {
    nextEl: '.experience-next',
    prevEl: '.experience-prev',
  },
  breakpoints: {
    0: {
      slidesPerView: 1.5, // mobile: show 1 full + half
    },
    768: {
      slidesPerView: 2.5, // tablet
    },
    1024: {
      slidesPerView: 5, // desktop
    }
  }
});

const swiper_partner = new Swiper('.partner-slider', {
  loop: true,
  slidesPerView: 3.5, // Shows 3 full slides + 0.5 of each side
  spaceBetween: 20,
  centeredSlides: false,
  slidesOffsetBefore: 40, // Adds space before first slide
  slidesOffsetAfter: 40,  // Adds space after last slide
  navigation: {
    nextEl: '.custom-next',
    prevEl: '.custom-prev',
  },
  autoplay: {
    delay: 1000,   // wait 3 seconds between slides
    disableOnInteraction: false
  },
  speed: 2000,
  breakpoints: {
    0: {
      slidesPerView: 1.5, // mobile: show 1 full + half
    },
    768: {
      slidesPerView: 3, // tablet
    },
    1024: {
      slidesPerView: 4, // desktop
    }
  }
});


const swiper_logo = new Swiper('.logo-slider', {
  loop: true,
  slidesPerView: 8.5,
  spaceBetween: 20,
  slidesOffsetBefore: 50,
  slidesOffsetAfter: 50,
  autoplay: {
    delay: 1000,   // wait 3 seconds between slides
    disableOnInteraction: false
  },
  speed: 2000,      // 2 seconds to slide to next
  breakpoints: {
    0: {
      slidesPerView: 3, // mobile: show 1 full + half
    },
    768: {
      slidesPerView: 5, // tablet
    },
    1024: {
      slidesPerView: 5, // desktop
    }
  }
});

const swiper_testimonials = new Swiper('.testimonials-slider', {
  loop: true,
  slidesPerView: 3,
   spaceBetween: 20,
    navigation: {
    nextEl: '.custom-next',
    prevEl: '.custom-prev',
  },
  breakpoints: {
    0: {
      slidesPerView: 1, // mobile: show 1 full + half
    },
    768: {
      slidesPerView: 1, // tablet
    },
    1024: {
      slidesPerView: 3, // desktop
    }
  }
});

function setEqualHeight() {
  const boxes = document.querySelectorAll('.testimonials-slider .swiper-slide .box-section');
  boxes.forEach(box => box.style.height = 'auto'); // reset first

  let maxHeight = 0;
  boxes.forEach(box => {
    if (box.offsetHeight > maxHeight) maxHeight = box.offsetHeight;
  });

  boxes.forEach(box => {
    box.style.height = maxHeight + 'px';
  });
}

window.addEventListener('load', setEqualHeight);
window.addEventListener('resize', setEqualHeight);

// Optional: If Swiper slides change dynamically, call inside Swiper's on init/update
swiper.on('slideChangeTransitionEnd', setEqualHeight);

document.addEventListener("DOMContentLoaded", function () {
        const tableWrapper = document.querySelector('.table-wrapper');
        const scrollLeftBtn = document.querySelector('.scroll-btn.left');
        const scrollRightBtn = document.querySelector('.scroll-btn.right');

        scrollLeftBtn.addEventListener('click', function () {
            tableWrapper.scrollBy({ left: -200, behavior: 'smooth' });
        });

        scrollRightBtn.addEventListener('click', function () {
            tableWrapper.scrollBy({ left: 200, behavior: 'smooth' });
        });
    });

/*Sticy Class add on scroll*/
  jQuery(window).scroll(function() {    
    var scroll = jQuery(window).scrollTop();

    if (scroll >= 400) {
        jQuery(".g-custom-header").addClass("sticky-head");
    } else {
        jQuery(".g-custom-header").removeClass("sticky-head");
    }
  });
  /*Sticy Class add on scroll*/

  AOS.init({once: true});


const sliderEl = document.querySelector('.partner-slider');

sliderEl.addEventListener('mouseenter', () => {
  swiper_partner.autoplay.stop();
});

sliderEl.addEventListener('mouseleave', () => {
  swiper_partner.autoplay.start();
});


