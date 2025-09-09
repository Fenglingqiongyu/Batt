window.onload = function(){
var mode = 0;      //选择导出方式：    0：使用时选择  1：默认使用图层导出模式   2：默认使用分享码导出方式 3：全都要
var Jpg_size = 320;			//预览图尺寸大小 默认:320 可选:125,320,640

var tuiguang = "战地小助手   帮助您更好的完成图章开发";				//广告推广，导入时控制台显示
var import_ms = "3000";					//多久后重定向页面，设置良好的时间能让导入者更好的看到您的信息，单位为ms

var Key_ShareExport = "1";			//默认分享码导出快捷键为 "1"
var Key_PrivateExport = "2";			//默认图层导出快捷键为 "2"
var Key_EmblemIM = "3";			//默认图章导入快捷键为 "3"
var Key_EmblemBJ = "4";			//默认图章差异性比较快捷键为"4"
var Key_switchAutoFill = "9";		//快速切换自动填充代码快捷键

var fetch_switch = 0;			/*	false	*/
var Auto_Redirect = "1";     //自动重定向开关（默认为1开启，导入完成后会自动打开对应图章.）
var Slot_web = "career/PersonID/emblems/preview/slot";
var Redirect_window = 0;				//重定向显示方式. 为1时将会通过新窗口弹出，0将会重定向
var PersonID = "0";
var auto_Fill = 1;						//控制输出为单代码还是一键导入代码（带重定向）
var Emblems_png = 1;
var png_cache = 1;						/*  采用保存映射列表的方式提前缓存地址以降低图片显示失败的机率（新创建图章将会继续尝试重新获取也许不需要？）  */
var count_list_con = 0;				/*		标志位		*/
var all_aliveshapes = 0;
var allshape = 0;					/*    可用图层缓存   */
var alive_emb = 0;
			//多图章输入


	fetch("/jsonrpc/web/api?Companion.initApp",
	{method:"POST",headers:{"X-GatewaySession":localStorage.gatewaySessionId},
	body:JSON.stringify
	({jsonrpc:"2.0",method:"Companion.initApp",params:{}})})   
	.then(res => res.json())
	.then(res => 
	{
		if(res.result != null)
		{
	if((res.result.personas[0].platform) == "pc")
		PersonID = res.result.personas[0].personaId;
	else PersonID = res.result.personas[1].personaId;
//	var PersonID = res.result.personas[1].personaId;
	console.log("初始化,获取到ID为 "+PersonID.replace(/.(?=.{2})/g,'🐺'));				//为了安全起见尽量不外显ID
	Slot_web = Slot_web.replaceAll("PersonID",PersonID);
		}
		else 
		{
			console.warn("初始化，PersonID获取失败。将以缺省值替代");
			Slot_web = Slot_web.replaceAll("PersonID","0");
		}
		console.info("您现在可以把控制台最小化/至于后台(推荐)"+"\n");
	})
/*                   初始化，获取PersonID以合成预览图地址                 */


fetch("/jsonrpc/web/api?Emblems.getAvailableShapes",
				{
					method:"POST",headers:
					{
						"X-GatewaySession":localStorage.gatewaySessionId
					},
					body:JSON.stringify
					({
						jsonrpc:"2.0",
						method:"Emblems.getAvailableShapes",
						params:
						{
							personaId: PersonID,
							platform: "pc"
						}
					})
				})
				.then(res => res.json())
				.then(res =>
				 {
					
					if(res.result != null)
				allshape = res.result;
		    	console.log("获取到可用图形共 "+allshape.length);
				})
				
			

if(typeof(js_bit) == "undefined")					//判断是否重复载入代码
{
	get_EmbledPNG_API();
	window.addEventListener("keyup", function (event) 
	{
	  switch (event.key) 
	  {
		case "0": alert('当前快捷键：\n'+'\n分享码导出模式：'+Key_ShareExport+'\n图章导出模式：'+Key_PrivateExport+'\n图章导入模式：'+Key_EmblemIM+"\n"+"\n自动填充状态："+auto_Fill+",当前图章数量: "+Object.keys(png_cache).length+get_numOfEmb());break;
		case Key_ShareExport: console.log("\n分享码导出模式");switch_methodAndcheck_WebSide(0);break;
		case Key_PrivateExport:console.log("\n图层导出模式"); switch_methodAndcheck_WebSide(1);break;
		case Key_EmblemIM: console.log("\n图章导入模式");Emblems_import();break;
		case Key_EmblemBJ: console.log("\n图章比较模式");Do_emblemBJ();break;
		case Key_switchAutoFill: console.log("\n自动填充开关");auto_Fill=!auto_Fill;if(auto_Fill){alert("当前自动填充开关为 \“开\”");console.log("当前自动填充开关为 \“开\”");}else {alert("当前自动填充开关为 \“关\”");console.log("当前自动填充开关为 \“关\”");}break;
	/*	case Key_EmblemCY: console.log("图章复制");			//未进行的项目，原因是图章列表的加载					*/
	/*	case "4": console.log("按下 "+event.key+"\n");console.log("");break;    */
		default : break;
	  }
	}, true);

function Do_emblemBJ()
{
	var emb_code = 0;
	if(!isNaN(window.location.pathname.split("/").pop())&&(fetch_switch == 1))		/*	如果在图章界面	*/
	{
		var emb_code = fetchPrivateEmblem(1);
		
	}
	else
	{
		var code = prompt("请输入您的图层代码,将会与您拥有的图形进行差异");
		if((code != null)&&(code.match(/asset/)))	emb_code = JSON.parse(code);
		else return 0;
		
	}
	
	var count_true = 0;
	var count_flase = 0;
	for(i=0;i<emb_code.length;i++)
	for(j=0;j<allshape.length;j++)
	{
		if((emb_code[i].asset) == (allshape[j].name))
		{
			count_true++;break;
		}
		if(j==(allshape.length-1))
		{
			count_flase++;
			console.log("\n匹配失败计数 "+count_flase+"\n");
			console.log("不匹配类型："+emb_code[i].asset);
			console.log(emb_code[i]);
			console.log(" \n");
		}
		
	}
	console.log("共 "+emb_code.length+"个元素，匹配成功 "+count_true+"，匹配失败 "+count_flase+"个");
	alert("共 "+emb_code.length+"个元素\n "+"匹配成功共 "+count_true+"，\n"+"匹配失败共 "+count_flase+"个\n"+"详细信息请查阅控制台。");
	
}

function get_numOfEmb()
{
	var emb_number = 0;
	if ((window.location.pathname.split("/").pop()) == "new" || (window.location.pathname.split("/")[5]) == "edit" ) console.log("true");
	if ((window.location.pathname.split("/").pop()) == "new" || (window.location.pathname.split("/")[5]) == "edit" )
	{
		emb_number = document.getElementsByClassName("layer").length;
		return("\n"+"已用图层数："+emb_number+" ,"+"可用图层数："+(40-emb_number)+" 。");
	}
	else return "\n";
}

	function fetchPrivateEmblem(bit)
	{
		
			fetch("/jsonrpc/web/api?Emblems.fetchPrivateEmblem",
				{
					method:"POST",headers:
					{
						"X-GatewaySession":localStorage.gatewaySessionId
					},body:JSON.stringify(
					{
						jsonrpc:"2.0",method:"Emblems.fetchPrivateEmblem",
						params:
						{
							personaId:localStorage.personaId,
							platform:"PC",
							slot:window.location.pathname.split("/").pop()			//获取页面图章ID
							}
					})
				})
				.then(res => res.json())
				.then(res => {
				console.log(res.result);
				//alert("图层导出模式:"+"\n"+"请点击'确定'以后,查看控制台信息");
				if(!bit)Newwindows_show(res.result,window.location.pathname.split("/").pop());
				else return res.result;
				})
	}

	function shareGalleryEmblem()
	{
		fetch("/jsonrpc/web/api?Emblems.shareGalleryEmblem",
				{
					method:"POST",headers:
					{
						"X-GatewaySession":localStorage.gatewaySessionId
					},
					body:JSON.stringify
					({
						jsonrpc:"2.0",
						method:"Emblems.shareGalleryEmblem",
						params:
						{
							slot:window.location.pathname.split("/").pop()
						}
					})
				})
				.then(res => res.json())
				.then(res =>
				 {
				console.info("预览图："+(res.result.imageUrlTemplate = res.result.imageUrlTemplate .replaceAll("[SIZE]","320"),res.result.imageUrlTemplate .replaceAll("[FORMAT]","png")));
				console.info("分享码："+res.result.shareKey);
				if(!auto_Fill)alert(res.result.shareKey);
				else Newwindows_show(res.result.shareKey,window.location.pathname.split("/").pop());
				})
	}

	function switch_methodAndcheck_WebSide(bit)
	{
		if ((!isNaN(window.location.pathname.split("/").pop()))&&(!window.location.pathname.match(/new/)))
		{
			if(bit)	console.info("图章序号："+window.location.pathname.split("/").pop()),fetchPrivateEmblem();
			else console.info("图章序号："+window.location.pathname.split("/").pop()),shareGalleryEmblem();
		}
		else 																	//非图章界面，报警，退出
	{
		console.info(window.location.pathname.split("/"));						//当前页面信息
		console.warn("当前未处于任何选择图章界面/不支持分享的图章");             //警报
		//alert("当前未处于任何选择图章界面/不支持分享的图章");    //不再做警告，忽略操作指令	
	}	
	}

	function Newwindows_show(sometext,slot)				//窗口化显示对应代码
	{
		if(auto_Fill == 1)var button_start = true;
		else var button_start = false;
		const newTab = window.open('', 'pop','height=800,width=1200,top=80,left=440,scrollbars=yes,location=no');
		newTab.document.open('text/html', 'replace');
		newTab.document.write("<div_tile>序号："+slot+"</div_tile>"+"<br>");
		if(Emblems_png == 1)
		newTab.document.write("<br>"+"<img src=\""+get_EmbledPNG(slot)+"\""+">"+"<br>"+"<br>");
		else {console.info("图片功能关闭");console.log(get_EmbledPNG(slot))};
		if(button_start)newTab.document.write(print_Privatecode(sometext,"inline","点击隐藏JS部分"));
		else newTab.document.write(print_Privatecode(sometext,"none","点击显示JS部分"));
		newTab.document.write("<style>body {background-image: url('https://eaassets-a.akamaihd.net/battlelog/battlebinary/sparta/companion/img/background/background_generic_faded-d8da6fa4.jpg'); background-repeat: no-repeat;background-size: cover;background-attachment: fixed; }div_tile{color: #FFFF}div_text {color: #FFF;font: inherit;font-size: 15;background-color: rgb(0,0,0,0.2);}</style>");
	}
	function get_EmbledPNG(slot)
	{
		 if(png_cache[slot].slot == slot) 
		{
			var tem_png = png_cache[slot].imageUrlTemplate;
			tem_png = tem_png.replaceAll("[FORMAT]","png");
			tem_png = tem_png.replaceAll("[SIZE]","320");
			return tem_png;
		}
		else console.warn("图片数据匹配失败,目标地址："+"slot");
	}
	
	function get_EmbledPNG_API()   /*	通过API获取图章缩略图	*/
	{
		var png_link = 0;
		fetch("/jsonrpc/web/api?Emblems.fetchAllPrivateEmblems",
		{method:"POST",
		headers:{"X-GatewaySession":localStorage.gatewaySessionId},
		body:JSON.stringify({jsonrpc:"2.0",method:"Emblems.fetchAllPrivateEmblems",
		params:
		{platform:"pc",personaId:PersonID}})})
		.then(res => res.json())
		.then(res => {
			png_cache = res.result;
			console.log("获取到图章缓存共："+Object.keys(png_cache).length);
			}
		)
		
	}

	function print_Privatecode(embeds_code,display_mode,button_text)							/* 生成一键复制脚本，带重定向 */
	{
		if(embeds_code.match(/asset/)){var method = "newPrivateEmblem";var data = "data";var slot_data = "\"career/0/emblems/preview/\"+res.result.slot";}
			else if(embeds_code.match(/------/)) {var method = "importSharedEmblem";var data = "shareKey";var slot_data = "\"career/0/emblems/preview/\"+res.result";}
		else return ("错误：特征匹配失败，匹配源数据为 "+embeds_code);
		
	/*	return("<button id=\"dw\" onclick=\"TrueOrFalse()\" value=\"点击显示\">"+button_text+"</button><br>"+"<br>"+"<div_text>"+"<P1 id=\"su\" style=\"display:"+display_mode+";\">"+"fetch(\"/jsonrpc/web/api\",{method:\"POST\",headers:{\"X-GatewaySession\":localStorage.gatewaySessionId,},body:JSON.stringify({jsonrpc:\"2.0\",method:\"Emblems."+method+"\",params:{"+data+":\'"+"</P1>"+embeds_code+"<P1 id=\"su1\" style=\"display:"+display_mode+";\">"+"\'}})}).then(res => res.json()).then(res =>{if(res.result!=null)location.href="+slot_data+";else alert(\"错误！导入失败\")})"+"</P1>"+"</div_text>");*/   
	/* return("<br>"+"<div_text>"+"<P1 id=\"su\" style=\"display:"+display_mode+";\">"+"console.log(\""+tuiguang+"\");"+"fetch(\"/jsonrpc/web/api\",{method:\"POST\",headers:{\"X-GatewaySession\":localStorage.gatewaySessionId,},body:JSON.stringify({jsonrpc:\"2.0\",method:\"Emblems."+method+"\",params:{"+data+":\'"+"</P1>"+embeds_code+"<P1 id=\"su1\" style=\"display:"+display_mode+";\">"+"\'}})}).then(res => res.json()).then(res =>{if(res.result!=null)location.href="+slot_data+";else alert(\"错误！导入失败\")})"+"</P1>"+"</div_text>"); */     //不延时推广
	return("<br>"+"<div_text>"+"<P1 id=\"su\" style=\"display:"+display_mode+";\">"+"clear();console.log(\""+tuiguang+"\n\");"+"fetch(\"/jsonrpc/web/api\",{method:\"POST\",headers:{\"X-GatewaySession\":localStorage.gatewaySessionId,},body:JSON.stringify({jsonrpc:\"2.0\",method:\"Emblems."+method+"\",params:{"+data+":\'"+"</P1>"+embeds_code+"<P1 id=\"su1\" style=\"display:"+display_mode+";\">"+"\'}})}).then(res => res.json()).then(res =>{if(res.result!=null)setTimeout(function(){location.href="+slot_data+"},"+import_ms+");else alert(\"错误！导入失败\")})"+"</P1>"+"</div_text>");    //延时推广
	}

	function Emblems_import()
	{
	if(Object.keys(png_cache).length > 99)	alert("您的图章存储已达上限(100),请清理图章后刷新页面再尝试导入。\n"+"当前图章数量: "+Object.keys(png_cache).length);
	else
	{
	var code = prompt("请输入您的图章分享代码/图层代码,如需导入多个请以(英文逗号) , 相隔",);
	if(code != null)
	{
			if(code.match(/------/))       //如果代码匹配分享码执行Import
			{
						if(code.match(/fetch/))									//采用提取而不是调用
						{
						var code_arry = code.split("'");
						if(code_arry.length > 1) //数据个数为多个    说明可能为全代码
							sharecode(code_arry[1]);
						}
						else
							sharecode(code);
			}	
			
			
			else if(code.match(/asset/))               //如果代码匹配图层代码则使用新图章API创建
			
						if(code.match(/fetch/))
									{
									var code_arry = code.split("'");
									if(code_arry.length > 1) //数据个数为多个    说明可能为全代码
										emblems_in(code_arry[1]);
									}
									else	
								emblems_in(code);
					
			else alert("无效的输入");
	}
	
	else console.log("空输入，任务取消");
	}
	}
	
	
		function sharecode(share_code)
		{
						fetch
					("/jsonrpc/web/api",
					{method:"POST",headers:
						{
						"X-GatewaySession":localStorage.gatewaySessionId
						},
						body:JSON.stringify
						(
							{
							jsonrpc:"2.0",method:"Emblems.importSharedEmblem", //Import方法
							params:
							{
								shareKey:share_code			//分享码
							}
							}
						)
					}
					)
				.then(res => res.json())
				.then(res => 
				{
					if(res.result!=undefined)						//如果返回值不为空，则判断导入成功
					{	
					switch(Auto_Redirect)
					{
						case "0":
							{
							 console.log("图章序号："+res.result);
							 console.log("请手动刷新图章界面");
							 alert("完成,请手动刷新图章页面");
							 break;
							};
						case "1":
							{
								if(Redirect_window == 0) location.href=Slot_web.replaceAll("slot",res.result);
								//else window.open   (Slot_web.replaceAll("slot",res.result),'showEmblem','height=800,width=600,top=80,left=640,resizable=no,toolbar=yes,menubar=yes');
								else window.open   (Slot_web.replaceAll("slot",res.result),'showEmblem','height=800,width=600,top=80,left=640,toolbar=yes,location=yes,directories=no,tatus=no,menubar=yes,scrollbars=yes,resizable=no,copyhistory=yes');
								break;    //自动重定向功能段判断
							};
						case "2":
							{
									return res.result;
							};
					
					};
					}
						else 
						{
							if(Auto_Redirect == "2") return 0;					//如果在队列模式则跳出程序
							alert("分享码错误"),
							console.log("导入失败，分享码不存在./分享码填写错误");
						}
					
			});
		}
		
		function emblems_in(embeds_code)
		{
		fetch("/jsonrpc/web/api?Emblems.newPrivateEmblem",
			{
				method:"POST",headers:
				{
					"X-GatewaySession":localStorage.gatewaySessionId,
				},
				body:JSON.stringify
					({
						jsonrpc:"2.0",method:"Emblems.newPrivateEmblem",       //创建新图章
						params:
						{
							data:embeds_code										    //图层信息 Max:40  服务器限制
						}
					})
			})
			
			.then(res => res.json())
			.then
				(res => 
					{
						if(res.result!=null)		
						
						 if(Auto_Redirect != 1)     //自动重定向功能段判断
						{
						 console.log("图章序号："+res.result.slot),
						 console.log("预览图："+(res.result.imageUrlTemplate = res.result.imageUrlTemplate .replaceAll("[SIZE]","320"),
						 res.result.imageUrlTemplate .replaceAll("[FORMAT]","png"))),
						 console.log("请手动刷新图章界面"),
						 alert("完成,请手动刷新图章页面")
						}
						else 
						{
							//alert("成功完成导入，点击确定以后将会自动打开"+"\n"+"但脚本也将失效,请再次手动运行该脚本");
							if(Redirect_window == 0) location.href=Slot_web.replaceAll("slot",res.result.slot);
							else window.open   (Slot_web.replaceAll("slot",res.result.slot),'showEmblem','height=800,width=600,top=80,left=640,resizable=no');
						}	//自动重定向功能段判断			
						 else alert("缺少的图层/代码不完整"),
						 console.log("导入失败，代码中可能存在您未拥有的图层./您复制的代码不完整")       
					}
				);
		}
	var js_bit = 1;					/*标志兼职技术位，统计加载次数避免重复加载。*/
	console.info("脚本已成功加载。您可以使用快捷键来使用对应功能"+"\n"+"请注意任何的刷新,重定向刷新页面操作都将会使脚本失效！逗你的，您可以使用相应的功能了");
	}
else
{
	js_bit++;
	alert("错误：请勿重复载入脚本,但功能变量已覆写  "+js_bit+"\n"+"如果您未这样做请刷新网页并尝试重新载入");
	console.warn("错误：请勿重复载入脚本 当前加载次数："+js_bit+"\n"+"如果您未这样做请刷新网页并尝试重新载入");
	clear();
}
}