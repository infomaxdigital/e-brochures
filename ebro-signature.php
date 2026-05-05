<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <!--<meta name="viewport" content="width=device-width, initial-scale=1">-->
	<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

    <!-- The above 3 meta tags *must* come first in the head; any other head content must come *after* these tags -->
    <meta name="description" content="">
    <meta name="author" content="">
    <link rel="icon" href="https://www.e-brochures.com.au/wp-content/uploads/2020/03/fav_icon.jpg">

    <title>eBrochures Email Signature</title>

    <!-- Bootstrap core CSS -->
    <link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/bootstrap/3.3.7/css/bootstrap.min.css" integrity="sha384-BVYiiSIFeK1dGmJRAkycuHAHRg32OmUcww7on3RYdg4Va+PmSTsz/K68vbdEjh4u" crossorigin="anonymous">

    <!-- IE10 viewport hack for Surface/desktop Windows 8 bug -->
    <link href="http://getbootstrap.com/assets/css/ie10-viewport-bug-workaround.css" rel="stylesheet">

    <!-- Custom styles for this template -->
    <link href="navbar.css" rel="stylesheet">

    <!-- Just for debugging purposes. Don't actually copy these 2 lines! -->
    <!--[if lt IE 9]><script src="http://getbootstrap.com/assets/js/ie8-responsive-file-warning.js"></script><![endif]-->
    <script src="http://getbootstrap.com/assets/js/ie-emulation-modes-warning.js"></script>

    <!-- HTML5 shim and Respond.js for IE8 support of HTML5 elements and media queries -->
    <!--[if lt IE 9]>
      <script src="https://oss.maxcdn.com/html5shiv/3.7.3/html5shiv.min.js"></script>
      <script src="https://oss.maxcdn.com/respond/1.4.2/respond.min.js"></script>
    <![endif]-->
  </head>

  <body>

    <div class="container">

        <form action="ebro-signature.php" method="POST" class="form-horizontal">
        <fieldset>

        <!-- Form Name -->
			<br />
        <legend style="color: #46215D;">eBrochures Email Signature</legend>

        <!-- Text input-->
        <div class="form-group">
          <label class="col-md-2 control-label" for="name">Name</label>
          <div class="col-md-10">
          <input id="name" name="name" type="text" placeholder="" class="form-control input-md">

          </div>
        </div>

        <!-- Text input-->
        <div class="form-group">
          <label class="col-md-2 control-label" for="role">Role</label>
          <div class="col-md-10">
          <input id="role" name="role" type="text" placeholder="" class="form-control input-md">

          </div>
        </div>

        <!-- Appended Input-->
        <div class="form-group">
          <label class="col-md-2 control-label" for="email">Email</label>
          <div class="col-md-10">
            <div class="input-group">
              <input id="email" name="email" class="form-control" placeholder="name" type="text">
              <span class="input-group-addon">@e-brochures.com.au</span>
            </div>

          </div>
        </div>
        <!-- Button -->
        <div class="form-group">
          <label class="col-md-2 control-label" for="generate"></label>
          <div class="col-md-10">
            <button type="submit" id="generate" name="generate" class="btn btn-primary">Generate</button>
          </div>
        </div>

        </fieldset>
        </form>

    <?php if(isset($_POST['generate'])) : ?>

<div class="col-md-12">
<style type="text/css">a[x-apple-data-detectors], a, a:link {color: inherit !important;text-decoration: none !important;font-size: 14px !important;font-family: inherit !important;font-weight: inherit !important;line-height: inherit !important;}a[href^=tel]{ color:#000001; text-decoration:none;}</style>
	
	<table width="100%" cellpadding="0" cellspacing="0" border="0" align="left">
    <tr>
        <td>
            <table width="600" cellpadding="0" cellspacing="0" border="0" align="left">
                <tr>
                    <td>
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" align="left">
                            <tr>
                                <td width="100%" valign="top" bgcolor="#ffffff" style="padding:0px;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" align="left">
                                        <tr>
                                            <td width="600" valign="top" colspan="1" style="font-family:Arial, Helvetica, sans-serif; color:#000000; padding-bottom:10px;">
                                                <table width="600" cellpadding="0" cellspacing="0" border="0" align="c">
                                                    <tr>
                                                        <td style="padding:7px 0 0px 0; line-height:21px;mso-line-height-rule: exactly;"> <span style="font-family:Arial, Helvetica, sans-serif;font-size:14px; font-weight:bold; color:#46215D; "><?php echo $_POST['name']; ?></span> </td>
                                                    </tr>
                                                    <tr>
                                                        <td style="padding:0px 0 5px 0; line-height:18px;mso-line-height-rule: exactly;"> <span style="font-family:Arial, Helvetica, sans-serif;font-size:14px; font-weight:bold; color:#000; "><?php echo $_POST['role']; ?></span></td>
                                                    </tr>
													<tr> <td height="15"></td></tr>
													<tr>
														<td> 
															<img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/line.png" />
														</td>
													</tr>
                                                    <tr>
                                                        <td width="600" valign="top" colspan="1" height="28" align="right" style="padding-bottom:15px; padding-top:15px;">
                                                            <table width="600" cellpadding="0" cellspacing="0" border="0" align="left">
                                                                <tr>
                                                                    <td width="600" valign="top" colspan="5" align="left"> <img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/sig-logo.png" alt="MMR logo" width="212" height="33" border="0" style="display:block;"> </td>
                                                                </tr>
                                                            </table>
                                                        </td>
                                                    </tr>
                                                    
                                                    <tr>
                                                        <td width="600" valign="middle" colspan="1" style="padding:3px 0 0 0px;font-family:Arial, Helvetica, sans-serif; font-size:12px; color:#6d6e70; line-height:25px; ">
                                                            <table width="500" cellpadding="0" cellspacing="0" border="0" align="left">
                                                                <tr>
                                                                   
                                                                    <td width="322" style="font-family:Arial, Regular, sans-serif; font-size:13px; color:#46215D; line-height:14px; mso-line-height-rule: exactly;"><a href="tel:+61390907000" style="color:#46215D!important;text-decoration:none!important;"> +61 3 9090 7000</a> <br />
                                                                        
                                                                        <a href="mailto:<?php echo $_POST['email']; ?>@e-brochures.com.au" style="color:#46215D; text-decoration:none;">
                                                                        <?php echo $_POST['email']; ?>@e-brochures.com.au</a>
																		<br />
                                                                           <a href="https://www.e-brochures.com.au/" style="color:#46215D;font-weight:bold !important;  text-decoration:none;"> e-brochures.com.au</a> </td>
                                                                </tr> 
																<tr> <td height="15"></td></tr>
																<tr>
																	<td>
																		<a href="https://www.instagram.com/ebrochures/" target="_blank"> <img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/instagram.png" /></a>
																			&nbsp;
																		<a href="https://www.linkedin.com/company/31168243/admin/" target="_blank"> <img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/linedin.png" /></a>&nbsp;
																		<a href="https://www.facebook.com/eBrochures/" target="_blank"> <img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/facebook.png" /></a>
																			&nbsp;
																		<a href="https://read.e-brochures.com.au/e-brochures/marketing_guide/#page/0" target="_blank"> <img src="https://www.e-brochures.com.au/wp-content/uploads/2020/05/e-brochure.png" /></a>
																		
																		
																	</td>
																</tr>
															
																 
                                                            </table>
                                                        </td>
                                                    </tr>
                                                    
                                                </table>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
		<tr>
														<td> 
															<img src="https://www.e-brochures.com.au/wp-content/uploads/2020/03/line.png" />
														</td>
													</tr>
		<tr>
			<td> <table width="220"> 
				<tr> <td height="15"></td></tr>
					<tr>
                               <td width="220" style="padding:0 0px 20px 0; line-height:11px; font-weight:normal;mso-line-height-rule: exactly;"> <span style="font-family:Arial, Helvetica, sans-serif;font-size:10px;line-height: 1.1 !important;font-weight:normal; color:#838383; ">If you are not the intended recipient of this email, please treat all information within as confidential and notify the sender above.</span>
								</td>
					</tr>
				</table>
			</td>
		</tr>
</table>
	
</div>

      

  <?php endif; ?>

    </div> <!-- /container -->


    <!-- Bootstrap core JavaScript
    ================================================== -->
    <!-- Placed at the end of the document so the pages load faster -->
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/1.12.4/jquery.min.js"></script>
    <script>window.jQuery || document.write('<script src="http://getbootstrap.com/assets/js/vendor/jquery.min.js"><\/script>')</script>
    <script src="http://getbootstrap.com/dist/js/bootstrap.min.js"></script>
    <!-- IE10 viewport hack for Surface/desktop Windows 8 bug -->
    <script src="http://getbootstrap.com/assets/js/ie10-viewport-bug-workaround.js"></script>
  </body>
</html>
