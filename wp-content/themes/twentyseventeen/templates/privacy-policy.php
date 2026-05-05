<?php 
/*Template Name: Privacy Policy */
get_header();
?>
<section class="s-policy">
	<div class="container">
		<div class="row">
			<div class="col-12">
				<div class="title-wrapper">
					<h1 class="fw-light"><?php echo get_the_title(); ?></h1>
				</div>
				<div class="text-wrapper">
					<?php echo get_field('privacy_policy_description'); ?>
				</div>
			</div>
		</div>
	</div>
</section>

<?php get_footer(); ?>