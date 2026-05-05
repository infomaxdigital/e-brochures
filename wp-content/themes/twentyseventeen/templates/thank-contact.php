<?php 
/*Template Name: Thank You Contact */
get_header();
?>
<section class="s-benifit-hero pt-60 pb-60">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('thanks_contact_section_title'); ?></h1>
                        <?php echo get_field('thanks_contact_section_description'); ?>
                        <div class="btn-wrapper">
                            <a href="<?php echo get_field('thanks_contact_button_link'); ?>" class="btn-primary"><?php echo get_field('thanks_contact_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php 
                            $thanks_contact_section_image = get_field('thanks_contact_section_image');
                        ?>
                        <img src="<?php echo $thanks_contact_section_image['url']; ?>" alt="<?php echo $thanks_contact_section_image['alt']; ?>" class="img-fluid">
                    </div>
                </div>
            </div>
             
        </div>
    </section>
<?php get_footer(); ?>