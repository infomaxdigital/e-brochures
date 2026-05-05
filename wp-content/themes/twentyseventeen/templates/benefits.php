<?php 
/*Template Name: Benefits */
get_header();
?>
<section class="s-benifit-hero pt-60">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('about_hero_section_title'); ?></span></h1>
                        <?php echo get_field('about_hero_section_description'); ?>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <script>
                        // Tell JS the correct path to your animation assets
                        var assetPath = "<?php echo get_template_directory_uri(); ?>/assets/animation/benefits/";
                    </script>

                    <div class="img-wrapper">
                      <div id="examples_animation_container" class="animation_container">
                        <canvas id="examples_canvas" class="canvas_container"></canvas>
                        <div id="examples_dom_overlay_container" class="animation_dom_container"></div>
                      </div>
                    </div>
                    <script>
    var canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function initExamplesAnimation() {
        canvas = document.getElementById("examples_canvas");
        anim_container = document.getElementById("examples_animation_container");
        dom_overlay_container = document.getElementById("examples_dom_overlay_container");

        var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.addEventListener("fileload", function (evt) {
            handleFileLoad(evt, comp);
        });

        loader.addEventListener("complete", function (evt) {
            handleComplete(evt, comp);
        });

        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") {
            images[evt.item.id] = evt.result;
        }
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;
        var ssMetadata = lib.ssMetadata;

        for (i = 0; i < ssMetadata.length; i++) {
            ss[ssMetadata[i].name] = new createjs.SpriteSheet({
                images: [queue.getResult(ssMetadata[i].name)],
                frames: ssMetadata[i].frames
            });
        }

        exportRoot = new lib.BenefitsIllustration_730x760();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.addEventListener("tick", stage);

        // ⭐ FINAL RESPONSIVE + RETINA ENGINE ⭐
        function resizeCanvas() {
            var containerWidth = anim_container.offsetWidth;

            // Original Animate stage size
            var originalWidth = lib.properties.width;
            var originalHeight = lib.properties.height;

            // Scale based on available width
            var scale = containerWidth / originalWidth;

            // New proportional height
            var newHeight = originalHeight * scale;

            // Retina pixel ratio
            var ratio = window.devicePixelRatio || 1;

            // Internal canvas resolution (retina)
            canvas.width = containerWidth * ratio;
            canvas.height = newHeight * ratio;

            // CSS visible layout size
            canvas.style.width = containerWidth + "px";
            canvas.style.height = newHeight + "px";

            // Scale full stage content
            stage.scaleX = stage.scaleY = scale * ratio;

            // ⭐ Fix container height so animation doesn't get cut or overflow
            anim_container.style.height = newHeight + "px";
            dom_overlay_container.style.height = newHeight + "px";

            stage.update();
        }

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    window.addEventListener("DOMContentLoaded", initExamplesAnimation);
</script>

                </div>
            </div>
        </div>
    </section>

    <section class="s-benifit-list s-benifit-one pt-60 pb-60"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php $benefits_one_section_image = get_field('benefits_one_section_image'); ?>
                        <img src="<?php echo $benefits_one_section_image['url']; ?>" alt="<?php echo $benefits_one_section_image['alt']; ?>"  class="img-fluid">
                    </div>
                </div>
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('benefits_one_section_title'); ?></span></h2>
                        <?php echo get_field('benefits_one_section_description'); ?>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="s-benifit-list pt-60 pb-60"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('benefits_two_section_title'); ?></h2>
                        <?php echo get_field('benefits_two_section_description'); ?>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                       <?php $benefits_two_section_image = get_field('benefits_two_section_image'); ?>
                        <img src="<?php echo $benefits_two_section_image['url']; ?>" alt="<?php echo $benefits_two_section_image['alt']; ?>"  class="img-fluid">
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="s-benifit-list pt-60 pb-60"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php $benefits_three_section_image = get_field('benefits_three_section_image'); ?>
                        <img src="<?php echo $benefits_three_section_image['url']; ?>" alt="<?php echo $benefits_three_section_image['alt']; ?>"  class="img-fluid">
                    </div>
                </div>
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('benefits_three_section_title'); ?></h2>
                        <?php echo get_field('benefits_three_section_description'); ?>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="s-benifit-list pt-60 pb-60"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('benefits_four_section_title'); ?></h2>
                        <?php echo get_field('benefits_four_section_description'); ?>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php $benefits_four_section_image = get_field('benefits_four_section_image'); ?>
                        <img src="<?php echo $benefits_four_section_image['url']; ?>" alt="<?php echo $benefits_four_section_image['alt']; ?>"  class="img-fluid">
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="s-benifit-list s-benifit-last s-benifit-last pt-60 pb-120"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php $benefits_five_section_image = get_field('benefits_five_section_image'); ?>
                        <img src="<?php echo $benefits_five_section_image['url']; ?>" alt="<?php echo $benefits_five_section_image['alt']; ?>"  class="img-fluid">
                    </div>
                </div>
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('benefits_five_section_title'); ?></h2>
                        <?php echo get_field('benefits_five_section_description'); ?>
                        <div class="btn-wrapper">
                            <a href="<?php echo get_field('benefits_five_button_link'); ?>" class="btn-primary"><?php echo get_field('benefits_five_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
<?php 
get_footer();
?>