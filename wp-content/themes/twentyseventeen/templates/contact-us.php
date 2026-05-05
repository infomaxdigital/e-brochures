<?php 
/*Template Name: Contact Us */
get_header();
?>
<section class="s-contact-form pt-120 pb-60">
        <div class="container">
            <div class="row"> 
                <div class="col-md-12">
                    <div class="title-section">
                        <h1><?php echo get_field('contact_section_title'); ?></h1>
                        <?php echo get_field('contact_section_description'); ?>
                    </div>
                    <div class="form-wrapper mt-4">
                        <?php echo do_shortcode(get_field('contact_form_shortcode')); ?>
                        <div class="required-mark-text">
                            <p><?php echo get_field('contact_form_required_marked_text'); ?></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
<?php get_footer(); ?>