<?php 
/*Template Name: Example */
get_header();
?>

<section class="s-benifit-hero pt-60 pb-60">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('example_hero_section_title'); ?></h1>
                        <?php echo get_field('example_hero_section_description'); ?>
                        <div class="btn-wrapper">
    						<a href="<?php echo get_field('example_hero_button_link'); ?>" class="btn-primary"><?php echo get_field('example_hero_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
    					</div>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <script>
                        // Tell JS the correct path to your animation assets
                        var assetPath = "<?php echo get_template_directory_uri(); ?>/assets/animation/example/";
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

        exportRoot = new lib.ExamplesIllustration_730x760();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.addEventListener("tick", stage);

        // ⭐ Fully responsive + Retina scaling
        function resizeCanvas() {
            var containerWidth = anim_container.offsetWidth;

            var originalWidth = lib.properties.width;
            var originalHeight = lib.properties.height;

            // Scaling factor
            var scale = containerWidth / originalWidth;

            // New proportional height
            var newHeight = originalHeight * scale;

            var ratio = window.devicePixelRatio || 1;

            // Internal pixel resolution (Retina)
            canvas.width = containerWidth * ratio;
            canvas.height = newHeight * ratio;

            // CSS layout width/height
            canvas.style.width = containerWidth + "px";
            canvas.style.height = newHeight + "px";

            // Scale stage content
            stage.scaleX = stage.scaleY = scale * ratio;

            // ⭐ Fix: Expand wrapper height so animation is NEVER cut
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

    <section class="s-portfolio pb-120" data-aos="fade-up" data-aos-duration="3000">
    	<div class="container">
    		<div class="row">
                <?php while( have_rows('examples_list') ): the_row(); ?>
    			<div class="col-md-4">
    				<div class="box-section">
                        <?php 
                            $example_image = get_sub_field('example_image');
                        ?>
    					<a href="<?php echo get_sub_field('button_link'); ?>" target="_blank"><img src="<?php echo $example_image['url']; ?>" alt="<?php echo $example_image['alt']; ?>" class="img-fluid"></a>
    					<div class="text-wrapper text-center">
    						<h3><?php echo get_sub_field('example_title'); ?></h3>
    						<p><?php echo get_sub_field('example_desription'); ?></p>
    						<div class="btn-wrapper">
    							<a href="<?php echo get_sub_field('button_link'); ?>" target="_blank" class="btn-primary"><?php echo get_sub_field('button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
    						</div>
    					</div>
    				</div>
    			</div>
                <?php endwhile; ?>
    			
    		</div>
    	</div>
    </section>

<?php get_footer(); ?>