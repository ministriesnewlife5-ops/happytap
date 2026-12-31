<?php
// Fetches the 20 how-to films (about 210 MB) that are too large for the zip. Run it once, from a terminal, in this folder:  php get-films.php
// The films are copied from https://new.happytap.in, so run it while that address still works. Each file's size is checked.
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
$F=json_decode('{"how-one-en.mp4": 9027977, "how-one-hi.mp4": 9481794, "how-one-ml.mp4": 9657119, "how-one-phone-en.mp4": 9688701, "how-one-phone-hi.mp4": 10065461, "how-one-phone-ml.mp4": 10531788, "how-one-phone-ta.mp4": 10734217, "how-one-phone-te.mp4": 10248396, "how-one-ta.mp4": 10034176, "how-one-te.mp4": 9594296, "how-team-en.mp4": 10521372, "how-team-hi.mp4": 10956614, "how-team-ml.mp4": 11275282, "how-team-phone-en.mp4": 10437786, "how-team-phone-hi.mp4": 10984453, "how-team-phone-ml.mp4": 11360047, "how-team-phone-ta.mp4": 12024462, "how-team-phone-te.mp4": 10940355, "how-team-ta.mp4": 11971077, "how-team-te.mp4": 10917450}',true);$bad=0;
foreach($F as $n=>$size){$to=__DIR__.'/public_html/'.$n;if(is_file($to)&&filesize($to)===$size){echo "have  $n\n";continue;}
  $o=fopen($to.'.part','wb');$c=curl_init('https://new.happytap.in/'.$n);curl_setopt_array($c,[CURLOPT_FILE=>$o,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_TIMEOUT=>900,CURLOPT_FAILONERROR=>true]);$k=curl_exec($c);fclose($o);clearstatcache();
  if($k&&filesize($to.'.part')===$size){rename($to.'.part',$to);echo "ok    $n\n";}else{@unlink($to.'.part');$bad++;echo "FAIL  $n\n";}}
echo $bad?"$bad films are missing. Run it again.\n":"All films are in public_html.\n";
