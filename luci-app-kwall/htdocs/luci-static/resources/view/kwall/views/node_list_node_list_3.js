/* KWall Static View Bundle: node_list_node_list_3 (browser-cached, named context) */
var __KWL_C_node_list_node_list_3 = (window.kwlPopCtx ? window.kwlPopCtx('node_list_node_list_3') : ((window.__KWL_Q && window.__KWL_Q.node_list_node_list_3 && window.__KWL_Q.node_list_node_list_3.shift()) || { V: {}, R: {} }));
var _kwlT = window._kwlT || function(k) { return (window._KWL_I18N && window._KWL_I18N[k] != null) ? window._KWL_I18N[k] : k; };
window.pwCloseNodeJsonModal = function() {
		var m = document.getElementById("pw_node_json_modal_mask");
		if (m) m.classList.remove("is-open");
	};

	window.pwOpenNodeJsonModal = function(nid) {
		if (!nid) return;
		if (typeof window.pwSyncNativeTheme === "function") window.pwSyncNativeTheme();
		var obj = window._pwNodeByIdMap && window._pwNodeByIdMap[nid];
		var mask = document.getElementById("pw_node_json_modal_mask");
		var ttl = document.getElementById("pw_njson_title");
		var meta = document.getElementById("pw_njson_meta");
		var box = document.getElementById("pw_njson_box");
		if (!mask || !box) return;
		var label = (obj && (obj.remarks || obj.remark)) || nid;
		if (ttl) ttl.textContent = "" + _kwlT("Inspect Sing-Box Outbound JSON") + " · " + label;
		if (meta) meta.textContent = "⏳ " + _kwlT("Generating live Sing-Box outbound JSON on demand...") + "";
		box.value = "";
		mask.classList.add("is-open");
		var fd = new FormData();
		fd.append("id", nid);
		fetch('' + __KWL_C_node_list_node_list_3.V.url_preview_node_outbound + '', { method: "POST", body: fd })
			.then(function(r) { return r.json(); })
			.then(function(res) {
				if (res && res.ok && res.json) {
					box.value = res.json;
					var advTxt = (res.chain_advisory && res.chain_advisory.summary) ? (" · " + res.chain_advisory.summary) : "";
					if (meta) meta.textContent = "✓ Sing-Box Outbound / Endpoint JSON" + advTxt;
				} else {
					box.value = (res && res.message) ? String(res.message) : "" + _kwlT("Incomplete node parameters for outbound generation.") + "";
					if (meta) meta.textContent = "⚠ " + _kwlT("Unable to compile outbound JSON for this node") + "";
				}
			})
			.catch(function() {
				box.value = "" + _kwlT("Network Error") + "";
				if (meta) meta.textContent = "✕ " + _kwlT("Network Error") + "";
			});
	};

	window.pwCopyNodeJsonModal = function() {
		var box = document.getElementById("pw_njson_box");
		if (!box || !box.value) return;
		if (window.pwCopyTextFallback) {
			window.pwCopyTextFallback(box.value, function(ok) {
				if (ok && window.pwToast) window.pwToast("✓ " + _kwlT("Copied Sing-Box outbound JSON to clipboard") + "", "ok");
			});
		}
	};

	window.pwCloseNodeShareModal = function() {
		var m = document.getElementById("pw_node_share_modal_mask");
		if (m) m.classList.remove("is-open");
	};

	window.pwCopyShareModalUri = function() {
		var ta = document.getElementById("pw_nshare_uri_box");
		if (!ta || !ta.value) return;
		var cnt = Number(ta.getAttribute("data-cnt") || "1") || 1;
		if (window.pwCopyTextFallback) {
			window.pwCopyTextFallback(ta.value, function(ok) {
				if (ok) {
					var msg = cnt > 1
						? "" + _kwlT("Copied %d node share links to clipboard") + "".replace("%d", String(cnt))
						: "" + _kwlT("Copied share link to clipboard") + "";
					if (window.pwToast) window.pwToast(msg, "ok");
				}
			});
		}
	};

	window.pwOpenNodeShareModal = function(nid) {
		var obj = window._pwNodeByIdMap && window._pwNodeByIdMap[nid];
		if (!obj || typeof window.pwBuildShareUrlFromNode !== "function") return;
		var uri = window.pwBuildShareUrlFromNode(obj);
		if (!uri) {
			if (window.pwToast) window.pwToast("" + _kwlT("This virtual or composite node cannot be exported as a standard share URI.") + "", "warn");
			return;
		}
		if (typeof window.pwSyncNativeTheme === "function") window.pwSyncNativeTheme();
		var mask = document.getElementById("pw_node_share_modal_mask");
		var ttl = document.getElementById("pw_nshare_title");
		var qrSec = document.getElementById("pw_nshare_qr_section");
		var qrBox = document.getElementById("pw_nshare_qr_box");
		var qrTip = document.getElementById("pw_nshare_qr_tip");
		var uriBox = document.getElementById("pw_nshare_uri_box");
		var cpBtn = document.getElementById("pw_nshare_copy_btn");
		if (ttl) ttl.textContent = (window.pwDecodePcdata || String)("" + _kwlT("Node Share & QR Code") + "") + " · " + (obj.remarks || nid);
		if (uriBox) {
			uriBox.value = uri;
			uriBox.rows = 3;
			uriBox.setAttribute("data-cnt", "1");
		}
		if (cpBtn) cpBtn.textContent = "" + _kwlT("Copy Share Link") + "";
		if (qrSec && qrBox) {
			qrSec.style.display = "flex";
			qrBox.innerHTML = "";
			var byteLen = window.TextEncoder ? new TextEncoder().encode(uri).length : uri.length;
			var qrCapOk = (byteLen + (byteLen !== uri.length ? 3 : 0)) <= 1273;
			if (qrCapOk && typeof window.QRCode === "function") {
				try {
					var qr = new QRCode(qrBox, {
						width: 176,
						height: 176,
						colorDark: "#000000",
						colorLight: "#ffffff",
						correctLevel: QRCode.CorrectLevel.M
					});
					qr.makeCode(uri);
					qrBox.style.display = "";
					if (qrTip) qrTip.textContent = "" + _kwlT("Scan with any mobile client (pure-white scan pad stays reliable in Dark Mode)") + "";
				} catch (e) {
					qrBox.style.display = "none";
					if (qrTip) qrTip.textContent = "" + _kwlT("QR payload exceeds capacity; please copy the share link below directly.") + "";
				}
			} else {
				qrBox.style.display = "none";
				if (qrTip) qrTip.textContent = "" + _kwlT("QR payload exceeds capacity; please copy the share link below directly.") + "";
			}
		}
		if (mask) mask.classList.add("is-open");
	};

	window.pwBatchExportSelectedLinks = function() {
		if (typeof window.pwBuildShareUrlFromNode !== "function") return;
		var cbs = document.querySelectorAll("#node_list input.nodes_select:checked");
		var uris = [];
		for (var i = 0; i < cbs.length; i++) {
			var nid = cbs[i].getAttribute("cbid") || "";
			var obj = nid && window._pwNodeByIdMap && window._pwNodeByIdMap[nid];
			if (!obj) continue;
			var u = window.pwBuildShareUrlFromNode(obj);
			if (u) uris.push(u);
		}
		if (!uris.length) {
			if (window.pwToast) window.pwToast("" + _kwlT("No shareable proxy nodes selected.") + "", "warn");
			return;
		}
		if (uris.length === 1) {
			var singleId = cbs[0].getAttribute("cbid") || "";
			if (singleId && window._pwNodeByIdMap && window._pwNodeByIdMap[singleId] && window.pwBuildShareUrlFromNode(window._pwNodeByIdMap[singleId])) {
				window.pwOpenNodeShareModal(singleId);
				window.pwCopyShareModalUri();
				return;
			}
		}
		var joined = uris.join("\n");
		if (typeof window.pwSyncNativeTheme === "function") window.pwSyncNativeTheme();
		var mask = document.getElementById("pw_node_share_modal_mask");
		var ttl = document.getElementById("pw_nshare_title");
		var qrSec = document.getElementById("pw_nshare_qr_section");
		var uriBox = document.getElementById("pw_nshare_uri_box");
		var cpBtn = document.getElementById("pw_nshare_copy_btn");
		if (ttl) ttl.textContent = "" + _kwlT("Batch Export Share Links") + " (" + uris.length + ")";
		if (qrSec) qrSec.style.display = "none";
		if (uriBox) {
			uriBox.value = joined;
			uriBox.rows = Math.min(10, Math.max(4, uris.length));
			uriBox.setAttribute("data-cnt", String(uris.length));
		}
		if (cpBtn) cpBtn.textContent = "" + _kwlT("Copy All Links") + "";
		if (mask) mask.classList.add("is-open");
		window.pwCopyShareModalUri();
	};

	window.pwSyncBatchFloatBar = function(cnt) {
		var bar = document.getElementById("pw_batch_float_bar");
		var num = document.getElementById("pw_batch_sel_cnt");
		if (!bar) return;
		var show = (cnt > 0) && (window.pwNodeMgrActiveTab === "list");
		bar.classList.toggle("is-visible", show);
		if (num) num.textContent = String(cnt || 0);
	};

	window.pwSaveNodeListReturnState = function(focusId) {
		try {
			var curTab = document.querySelector("#node_list .cbi-tabmenu > li.cbi-tab");
			var grp = curTab ? (curTab.getAttribute("group_name") || "") : "";
			var tbl = grp ? document.getElementById("cbi-kwall-nodes-" + grp + "-table") : null;
			var sInp = tbl && tbl.parentElement ? tbl.parentElement.querySelector(".pw-filter input[type='search'], .pw-filter input[type='text']") : null;
			sessionStorage.setItem("kwl_nl_return_state", JSON.stringify({
				ts: Date.now(),
				group: grp,
				filterKw: sInp ? sInp.value : "",
				scrollY: window.scrollY || window.pageYOffset || 0,
				focusId: focusId || ""
			}));
		} catch (e) {}
	};

	function pwAssessClientChainCompat(frontObj, landObj) {
		if (!frontObj || !landObj) return null;
		var fp = String(frontObj.protocol || frontObj.socks_protocol || "").toLowerCase();
		var ft = String(frontObj.transport || "").toLowerCase();
		var lp = String(landObj.protocol || landObj.socks_protocol || "").toLowerCase();
		var lt = String(landObj.transport || "").toLowerCase();
		var landUdp = (lp === "hysteria2" || lp === "tuic" || lp === "wireguard" || lp === "warp" || lp === "masque");
		if (fp === "http" && landUdp) {
			return { warn: true, msg: "" + _kwlT("Protocol Warning: Front hop uses HTTP proxy (TCP-only) and cannot carry UDP packets required by the landing QUIC/WireGuard protocol.") + "" };
		}
		if ((lp === "hysteria2" || lp === "tuic") && fp !== "_urltest") {
			return { warn: false, msg: "" + _kwlT("Protocol Tip: Landing hop uses QUIC (Hysteria2/TUIC); ensure the front transit node supports UDP relay to avoid QUIC-over-TCP head-of-line blocking.") + "" };
		}
		if (ft === "xhttp" || lt === "xhttp") {
			return { warn: false, msg: "" + _kwlT("Protocol Tip: XHTTP split-stream transport inside a multi-hop chain increases handshake RTT and may restrict inner UDP relay.") + "" };
		}
		return null;
	}

	window.pwRenderNqdChainTrack = function() {
		var box = document.getElementById("pw_nqd_chain_track");
		var cmEl = document.getElementById("pw_nqd_chain_mode");
		if (!box || !cmEl) return;
		var cm = cmEl.value;
		if (cm !== "1" && cm !== "2" && cm !== "3" && cm !== "warp") {
			box.style.display = "none";
			box.innerHTML = "";
			return;
		}
		var selfId = window._pwCurrentNqdId || "";
		var selfObj = (selfId && window._pwNodeByIdMap) ? window._pwNodeByIdMap[selfId] : null;
		var selfRmk = (document.getElementById("pw_nqd_remarks")?.value || "").trim() || "" + _kwlT("This Node") + "";
		var hopSel = document.getElementById("pw_nqd_hop_node");
		var hopId = hopSel ? (hopSel.value || "") : "";
		var hopObj = (hopId && window._pwNodeByIdMap) ? window._pwNodeByIdMap[hopId] : null;
		var hopTxt = (hopSel && hopSel.selectedIndex >= 0 && hopId) ? (hopSel.options[hopSel.selectedIndex].text || "") : "" + _kwlT("Select Hop") + "";
		hopTxt = hopTxt.replace(/^\[[^\]]+\]\s*/, "");
		var lan = '<span class="pw-pill pw-pill-slate" style="font-size:11px;">🏠 ' + _kwlT("LAN") + '</span>';
		var arr = '<span style="opacity:0.6;font-weight:700;">➔</span>';
		var flowHtml = "";
		var adv = null;
		if (cm === "1") {
			flowHtml = lan + arr
				+ '<span class="pw-pill pw-pill-amber" style="font-size:11px;">🟧 ' + _kwlT("Front Unblocker") + ': <b>' + escape_html(hopTxt) + '</b></span>' + arr
				+ '<span class="pw-pill pw-pill-green" style="font-size:11px;">🟩 ' + escape_html(selfRmk) + ' · ★ ' + _kwlT("Final Exit IP") + '</span>';
			adv = pwAssessClientChainCompat(hopObj, selfObj);
		} else if (cm === "2") {
			flowHtml = lan + arr
				+ '<span class="pw-pill pw-pill-blue" style="font-size:11px;">🟦 ' + escape_html(selfRmk) + '</span>' + arr
				+ '<span class="pw-pill pw-pill-green" style="font-size:11px;">🛡 ' + _kwlT("Landing Shield") + ': <b>' + escape_html(hopTxt) + '</b> · ★ ' + _kwlT("Final Exit IP") + '</span>';
			adv = pwAssessClientChainCompat(selfObj, hopObj);
		} else if (cm === "warp") {
			flowHtml = lan + arr
				+ '<span class="pw-pill pw-pill-blue" style="font-size:11px;">🟦 ' + escape_html(selfRmk) + '</span>' + arr
				+ '<span class="pw-pill pw-pill-green" style="font-size:11px;">☁ <b>Cloudflare WARP</b> · ★ ' + _kwlT("Clean Exit") + '</span>';
			adv = pwAssessClientChainCompat(selfObj, { protocol: "warp" });
		} else {
			var opt3Txt = cmEl.options[cmEl.selectedIndex] ? cmEl.options[cmEl.selectedIndex].text : "WAN";
			flowHtml = lan + arr
				+ '<span class="pw-pill pw-pill-slate" style="font-size:11px;">🔌 ' + escape_html(opt3Txt) + '</span>' + arr
				+ '<span class="pw-pill pw-pill-green" style="font-size:11px;">🟩 ' + escape_html(selfRmk) + ' · ★ ' + _kwlT("Final Exit IP") + '</span>';
		}
		var advHtml = "";
		if (adv && adv.msg) {
			var aStyle = adv.warn
				? "border:1px solid rgba(245,158,11,0.38);background:rgba(245,158,11,0.10);"
				: "border:1px solid rgba(59,130,246,0.28);background:rgba(59,130,246,0.07);";
			advHtml = '<div style="width:100%;margin-top:4px;padding:5px 8px;border-radius:6px;font-size:11.5px;line-height:1.4;' + aStyle + '">'
				+ (adv.warn ? "⚠ " : "💡 ") + escape_html(adv.msg) + '</div>';
		}
		box.innerHTML = flowHtml + advHtml;
		box.style.display = "flex";
	};

	window.pwSyncNqdChainMode = function() {
		var cm = document.getElementById("pw_nqd_chain_mode").value;
		var hf = document.getElementById("pw_nqd_hop_field");
		var hl = document.getElementById("pw_nqd_hop_lbl");
		var hopSel = document.getElementById("pw_nqd_hop_node");
		if (!hf || !hl) return;
		if (cm === "1" || cm === "2") {
			hf.style.display = "";
			hl.textContent = (cm === "1") ? "" + _kwlT("Preproxy Node") + "" : "" + _kwlT("Landing Node") + "";
			if (hopSel) {
				Array.prototype.forEach.call(hopSel.options, function(opt) {
					if (opt.getAttribute("data-is-ut") === "1") {
						var baseCycle = (opt.getAttribute("data-ut-cycle") === "1");
						if (cm === "2") {
							opt.disabled = true;
							opt.hidden = true;
							if (hopSel.value === opt.value) hopSel.value = "";
						} else {
							opt.hidden = false;
							opt.disabled = baseCycle;
						}
					}
				});
			}
		} else {
			hf.style.display = "none";
		}
		window.pwRenderNqdChainTrack();
	};

	window.pwOpenNodeQuickDrawer = function(nid) {
		var obj = window._pwNodeByIdMap && window._pwNodeByIdMap[nid];
		if (!obj) {
			window.pwSaveNodeListReturnState(nid);
			window.location.href = '' + __KWL_C_node_list_node_list_3.V.url_node_config + '/' + encodeURIComponent(nid);
			return;
		}
		var proto = String(obj.protocol || "");
		if (proto.indexOf("_") === 0) {
			// Virtual composite nodes (_shunt / _urltest / _iface) open full config directly with state memory
			window.pwSaveNodeListReturnState(nid);
			window.location.href = '' + __KWL_C_node_list_node_list_3.V.url_node_config + '/' + encodeURIComponent(nid);
			return;
		}
		if (typeof window.pwSyncNativeTheme === "function") window.pwSyncNativeTheme();
		window._pwCurrentNqdId = nid;
		document.getElementById("pw_nqd_id").value = nid;
		if (typeof window.pwSaveNodeListReturnState === "function") {
			try { window.pwSaveNodeListReturnState(nid); } catch (e) {}
		}
		var fullLink = document.getElementById("pw_nqd_full_link");
		if (fullLink) fullLink.href = '' + __KWL_C_node_list_node_list_3.V.url_node_config + '/' + encodeURIComponent(nid);
		document.getElementById("pw_nqd_title").textContent = "" + _kwlT("Quick Edit Node") + " · " + (obj.remarks || nid);
		document.getElementById("pw_nqd_proto_pill").innerHTML = '<span class="pw-pill pw-pill-blue">' + escape_html((obj.type || "") + " · " + proto.toUpperCase()) + '</span>';
		var lockBar = document.getElementById("pw_nqd_lock_bar");
		var lockMeta = (window._pwNodeOverviewMeta && window._pwNodeOverviewMeta.locked && window._pwNodeOverviewMeta.locked[nid]) || obj.user_edited || "";
		if (lockBar) {
			if (String(obj.add_mode || "") === "2" && lockMeta) {
				document.getElementById("pw_nqd_lock_fields").textContent = "" + _kwlT("Protected across updates") + " (" + lockMeta + ")";
				lockBar.style.display = "flex";
			} else {
				lockBar.style.display = "none";
			}
		}
		document.getElementById("pw_nqd_remarks").value = obj.remarks || "";
		document.getElementById("pw_nqd_group").value = (obj.group && obj.group !== "default") ? obj.group : "default";
		document.getElementById("pw_nqd_address").value = obj.address || "";
		document.getElementById("pw_nqd_port").value = obj.port || "";
		var ovInp = document.getElementById("pw_nqd_ov_addr");
		if (ovInp) ovInp.value = obj.override_address || "";
		document.getElementById("pw_nqd_test_res").style.display = "none";

		// Populate group datalist
		var dl = document.getElementById("pw_nqd_group_datalist");
		if (dl && window._pwNodeGroupsMap) {
			dl.innerHTML = Object.keys(window._pwNodeGroupsMap).map(function(g) {
				return '<option value="' + escape_html(g) + '"></option>';
			}).join("");
		}

		// Populate chain proxy hop candidate selector (Sing-Box normal nodes excluding self & chained loops)
		var coreType = String(obj.type || "");
		var chainWrap = document.getElementById("pw_nqd_chain_wrap");
		if (coreType === "sing-box") {
			chainWrap.style.display = "flex";
			var hopSel = document.getElementById("pw_nqd_hop_node");
			var opts = ['<option value="">-- ' + _kwlT("Please choose") + ' --</option>'];
			var curHop = (obj.chain_proxy === "1") ? (obj.preproxy_node || "") : ((obj.chain_proxy === "2") ? (obj.to_node || "") : "");
			var referencedAsHopBy = null;
			Object.keys(window._pwNodeByIdMap || {}).forEach(function(oid) {
				if (oid === nid) return;
				var on = window._pwNodeByIdMap[oid];
				if (!on) return;
				var oref = (on.chain_proxy === "1") ? on.preproxy_node : ((on.chain_proxy === "2") ? on.to_node : "");
				if (oref === nid) referencedAsHopBy = on.remarks || oid;
			});
			Object.keys(window._pwNodeByIdMap || {}).forEach(function(cid) {
				if (cid === nid) return;
				var cn = window._pwNodeByIdMap[cid];
				if (!cn) return;
				var cnProto = String(cn.protocol || "");
				var isUt = (cnProto === "_urltest");
				if (cnProto.indexOf("_") === 0 && !isUt) return;
				if (!isUt && String(cn.type || "") !== coreType && cid !== curHop) return;
				var gLbl = isUt ? "[URLTest] " : ((cn.group && cn.group !== "") ? ("[" + cn.group + "] ") : "");
				var cnHop = (cn.chain_proxy === "1") ? cn.preproxy_node : ((cn.chain_proxy === "2") ? cn.to_node : "");
				var utSelfCycle = false;
				var utMemberChained = false;
				if (isUt) {
					var mArr = Array.isArray(cn.urltest_node) ? cn.urltest_node : (cn.urltest_node ? String(cn.urltest_node).split(/\s+/) : []);
					for (var mi = 0; mi < mArr.length; mi++) {
						if (mArr[mi] === nid) { utSelfCycle = true; break; }
						var mn = window._pwNodeByIdMap[mArr[mi]];
						if (mn && (mn.chain_proxy === "1" || mn.chain_proxy === "2")) utMemberChained = true;
					}
				}
				var isBlocked = utSelfCycle || utMemberChained || (cnHop && cnHop !== "") || (referencedAsHopBy !== null);
				var suffixWarn = "";
				if (utSelfCycle) suffixWarn = " (⚠ " + _kwlT("Cycle: Includes This Node") + ")";
				else if (utMemberChained) suffixWarn = " (⚠ " + _kwlT("Member Already Chained") + ")";
				else if (cnHop === nid) suffixWarn = " (⚠ " + _kwlT("Cycle") + ")";
				else if (cnHop) suffixWarn = " (⚠ " + _kwlT("Already Chained") + ")";
				else if (referencedAsHopBy) suffixWarn = " (⚠ " + _kwlT("Used as Hop") + ")";
				var selAttr = (cid === curHop) ? ' selected="selected"' : '';
				var disAttr = (isBlocked && cid !== curHop) ? ' disabled="disabled"' : '';
				var extraUtAttr = isUt ? (' data-is-ut="1" data-ut-cycle="' + ((isBlocked && cid !== curHop) ? "1" : "0") + '"') : '';
				var shieldPfx = isUt ? '⚡ ' : ((cnProto === 'warp' || cnProto === 'masque') ? '🛡 ' : '');
				opts.push('<option value="' + escape_html(cid) + '"' + selAttr + disAttr + extraUtAttr + '>' + escape_html(shieldPfx + gLbl + (cn.remarks || cid) + suffixWarn) + '</option>');
			});
			hopSel.innerHTML = opts.join("");
			var cmSel = document.getElementById("pw_nqd_chain_mode");
			var opt3 = cmSel.querySelector('option[value="3"]');
			if (obj.chain_proxy === "3") {
				if (!opt3) {
					opt3 = document.createElement("option");
					opt3.value = "3";
					cmSel.appendChild(opt3);
				}
				opt3.textContent = "" + _kwlT("Outbound Interface") + "" + (obj.outbound_iface ? (" (" + obj.outbound_iface + ")") : "");
			} else if (opt3) {
				opt3.remove();
			}
			cmSel.value = (obj.chain_proxy === "1" || obj.chain_proxy === "2" || obj.chain_proxy === "3" || obj.chain_proxy === "warp") ? obj.chain_proxy : "";
			window.pwSyncNqdChainMode();
		} else {
			chainWrap.style.display = "none";
		}

		document.getElementById("pw_node_quick_drawer_mask").classList.add("is-open");
		setTimeout(function() { document.getElementById("pw_nqd_remarks").focus(); }, 40);
	};

	window.pwCloseNodeQuickDrawer = function() {
		var m = document.getElementById("pw_node_quick_drawer_mask");
		if (m) m.classList.remove("is-open");
	};

	window.pwGoFullNodeConfig = function() {
		var inp = document.getElementById("pw_nqd_id");
		var nid = window._pwCurrentNqdId || (inp && inp.value) || "";
		if (!nid) return;
		if (typeof window.pwSaveNodeListReturnState === "function") {
			try { window.pwSaveNodeListReturnState(nid); } catch (e) {}
		}
		var fullLink = document.getElementById("pw_nqd_full_link");
		var targetUrl = '' + __KWL_C_node_list_node_list_3.V.url_node_config + '/' + encodeURIComponent(nid);
		if (fullLink && fullLink.getAttribute("href") !== targetUrl) {
			fullLink.setAttribute("href", targetUrl);
		}
	};


	function pwRenderChainMatrixBlock(res, escFn, switchUrl) {
		var parts = [];
		if (res && res.ok) {
			var land = [];
			if (res.country) land.push(escFn(res.country));
			if (res.ip) land.push(escFn(res.ip));
			if (res.isp) land.push(escFn(res.isp));
			parts.push('<div><span class="pw-pill pw-pill-green">✓ ' + (res.rtt_ms || 0) + ' ms</span> '
				+ '<b>' + escFn(res.chain || "") + '</b>'
				+ (land.length ? (' · <span style="opacity:0.86;">' + _kwlT("Landing Exit") + ': <code>' + land.join(" · ") + '</code></span>') : '')
				+ '</div>');
		} else {
			parts.push('<div><span class="pw-pill pw-pill-red">✕ ' + _kwlT("Failed") + '</span> '
				+ (res && res.chain ? ('<b>' + escFn(res.chain) + '</b> · ') : '')
				+ '<span class="pw-text-danger">' + escFn((res && res.message) || "" + _kwlT("Connection test failed.") + "") + '</span></div>');
		}
		if (res && res.self_target_fallback) {
			parts.push('<div style="margin-top:5px;font-size:11.5px;opacity:0.82;">🛡 ' + _kwlT("Probe URL matched landing address; auto-switched to generate_204 to prevent self-loop & DNS leak.") + '</div>');
		}
		var hm = (res && Array.isArray(res.hop_matrix)) ? res.hop_matrix : [];
		if (hm.length > 0) {
			var rows = '';
			hm.forEach(function(item) {
				var aTxt = (item.alone_ms != null) ? ('<span class="pw-pill pw-pill-green" style="font-size:10.5px;">' + item.alone_ms + ' ms</span>') : '<span class="pw-pill pw-pill-red" style="font-size:10.5px;">' + _kwlT("Timeout") + '</span>';
				var cTxt = (item.chain_ms != null) ? ('<span class="pw-pill pw-pill-blue" style="font-size:10.5px;">' + item.chain_ms + ' ms</span>') : '<span class="pw-pill pw-pill-red" style="font-size:10.5px;">' + _kwlT("Timeout") + '</span>';
				var vTxt = '';
				if (item.verdict === "ok") {
					var ovh = (item.alone_ms != null && item.chain_ms != null && item.chain_ms >= item.alone_ms) ? (' (+' + (item.chain_ms - item.alone_ms) + 'ms)') : '';
					vTxt = '<span class="pw-pill pw-pill-green" style="font-size:10.5px;">✓ ' + _kwlT("Relay OK") + '' + escFn(ovh) + '</span>';
				} else if (item.verdict === "hop_dead") {
					vTxt = '<span class="pw-pill pw-pill-red" style="font-size:10.5px;">⛔ ' + _kwlT("Front Hop Offline") + '</span>';
				} else {
					vTxt = '<span class="pw-pill pw-pill-amber" style="font-size:10.5px;" title="' + escFn(item.err || "") + '">⚠ ' + _kwlT("Front OK · Landing Port Blocked") + '</span>';
				}
				rows += '<tr style="border-top:1px solid rgba(127,127,127,0.16);">'
					+ '<td style="padding:4px 7px;text-align:left;font-weight:600;">' + escFn(item.remark || item.id || "-") + '</td>'
					+ '<td style="padding:4px 7px;text-align:right;white-space:nowrap;">' + aTxt + '</td>'
					+ '<td style="padding:4px 7px;text-align:right;white-space:nowrap;">' + cTxt + '</td>'
					+ '<td style="padding:4px 7px;text-align:left;">' + vTxt + '</td>'
					+ '</tr>';
			});
			parts.push('<div style="margin-top:7px;overflow-x:auto;border-radius:6px;border:1px solid rgba(127,127,127,0.2);background:rgba(127,127,127,0.04);">'
				+ '<table style="width:100%;border-collapse:collapse;font-size:11.5px;">'
				+ '<thead><tr style="opacity:0.75;background:rgba(127,127,127,0.06);">'
				+ '<th style="padding:4px 7px;text-align:left;">' + _kwlT("Front Transit Hop") + '</th>'
				+ '<th style="padding:4px 7px;text-align:right;">' + _kwlT("Front Alone") + '</th>'
				+ '<th style="padding:4px 7px;text-align:right;">' + _kwlT("Full Chain") + '</th>'
				+ '<th style="padding:4px 7px;text-align:left;">' + _kwlT("Attribution") + '</th>'
				+ '</tr></thead><tbody>' + rows + '</tbody></table></div>');
		}
		if (res && res.can_switch_fallback && res.hop_group_id) {
			parts.push('<div style="margin-top:7px;padding:6px 9px;border-radius:6px;border:1px solid rgba(245,158,11,0.35);background:rgba(245,158,11,0.08);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;">'
				+ '<span>💡 ' + _kwlT("URLTest only probes generate_204 on the front hop and cannot sense landing-port blocks. Switch this preproxy group to Fallback passive circuit-breaking?") + '</span>'
				+ '<button type="button" class="btn cbi-button cbi-button-apply" style="margin:0 !important;padding:2px 9px;font-size:11.5px;" data-gid="' + escFn(res.hop_group_id) + '" data-url="' + escFn(switchUrl) + '" onclick="pwSwitchPreproxyToFallback(this)">⚡ ' + _kwlT("Switch Group to Fallback Auto-Bypass") + '</button>'
				+ '</div>');
		}
		return parts.join("");
	}

	window.pwSwitchPreproxyToFallback = function(btn) {
		if (!btn) return;
		var gid = btn.getAttribute("data-gid") || "";
		var url = btn.getAttribute("data-url") || "";
		if (!gid || !url) return;
		btn.disabled = true;
		var fd = new FormData();
		fd.append("group_id", gid);
		fetch(url, { method: "POST", body: fd })
			.then(function(r) { return r.json(); })
			.then(function(res) {
				if (res && res.ok) {
					btn.textContent = "✓ " + _kwlT("Switched to Fallback") + "";
					if (window.pwToast) window.pwToast("✓ " + (res.message || "" + _kwlT("Switched to Fallback") + ""), "ok");
				} else {
					btn.disabled = false;
					if (window.pwToast) window.pwToast((res && res.message) || "" + _kwlT("Error") + "", "warn");
				}
			})
			.catch(function() { btn.disabled = false; });
	};

	window.pwRunDrawerChainTest = function(btn) {
		var nid = document.getElementById("pw_nqd_id").value;
		var box = document.getElementById("pw_nqd_test_res");
		if (!nid || !box) return;
		if (btn) btn.disabled = true;
		box.style.display = "block";
		box.innerHTML = '<span style="opacity:0.8;">⏳ ' + _kwlT("Spinning up isolated test instance to verify Alone vs. Chain dual-hop matrix & exit IP...") + '</span>';
		var cm = document.getElementById("pw_nqd_chain_mode").value;
		var hop = document.getElementById("pw_nqd_hop_node").value;
		var draft = {
			remarks: document.getElementById("pw_nqd_remarks").value.trim(),
			address: document.getElementById("pw_nqd_address").value.trim(),
			override_address: (document.getElementById("pw_nqd_ov_addr")?.value || "").trim(),
			port: document.getElementById("pw_nqd_port").value.trim(),
			chain_proxy: cm,
			preproxy_node: (cm === "1") ? hop : "",
			to_node: (cm === "2") ? hop : ""
		};
		var fd = new FormData();
		fd.append("id", nid);
		fd.append("draft", JSON.stringify(draft));
		fetch('' + __KWL_C_node_list_node_list_3.V.url_test_chain_proxy + '', { method: "POST", body: fd })
			.then(function(r) { return r.json(); })
			.then(function(res) {
				box.innerHTML = pwRenderChainMatrixBlock(res, escape_html, '' + __KWL_C_node_list_node_list_3.V.url_switch_group_to_fallback + '');
			})
			.catch(function() { box.innerHTML = '<span class="pw-text-danger">' + _kwlT("Network Error") + '</span>'; })
			.finally(function() { if (btn) btn.disabled = false; });
	};

	window.pwResetNodeOverridesDrawer = function(btn) {
		var nid = document.getElementById("pw_nqd_id").value;
		if (!nid) return;
		if (btn) btn.disabled = true;
		var fd = new FormData();
		fd.append("id", nid);
		fetch('' + __KWL_C_node_list_node_list_3.V.url_reset_node_overrides + '', { method: "POST", body: fd })
			.then(function(r) { return r.json(); })
			.then(function(res) {
				if (!res || !res.ok) throw new Error((res && res.message) || "" + _kwlT("Error") + "");
				if (window._pwNodeOverviewMeta && window._pwNodeOverviewMeta.locked) {
					delete window._pwNodeOverviewMeta.locked[nid];
				}
				window.pwCloseNodeQuickDrawer();
				if (window.pwToast) window.pwToast("" + _kwlT("Restored subscription default parameters.") + "", "ok");
				window.pwRefreshNodeListInPlace();
				if (window.pwLoadNodeOverview) window.pwLoadNodeOverview(true);
			})
			.catch(function(e) {
				if (window.pwToast) window.pwToast(e.message || "" + _kwlT("Error") + "", "err");
			})
			.finally(function() { if (btn) btn.disabled = false; });
	};

	window.pwSaveNodeQuickDrawer = function(btn) {
		var nid = document.getElementById("pw_nqd_id").value;
		if (!nid) return;
		var cm = document.getElementById("pw_nqd_chain_mode").value;
		var hop = document.getElementById("pw_nqd_hop_node").value;
		var fd = new FormData();
		fd.append("id", nid);
		fd.append("remarks", document.getElementById("pw_nqd_remarks").value.trim());
		fd.append("group", document.getElementById("pw_nqd_group").value.trim());
		fd.append("address", document.getElementById("pw_nqd_address").value.trim());
		fd.append("override_address", (document.getElementById("pw_nqd_ov_addr")?.value || "").trim());
		fd.append("port", document.getElementById("pw_nqd_port").value.trim());
		fd.append("chain_proxy", cm);
		if (cm === "1") fd.append("preproxy_node", hop);
		if (cm === "2") fd.append("to_node", hop);
		if (btn) btn.disabled = true;
		fetch('' + __KWL_C_node_list_node_list_3.V.url_save_node_quick + '', { method: "POST", body: fd })
			.then(function(r) { return r.json(); })
			.then(function(res) {
				if (!res || !res.ok) {
					var msg = (res && res.message) || "" + _kwlT("Error") + "";
					if (window.pwToast) window.pwToast(msg, "err"); else alert(msg);
					return;
				}
				if (res.user_edited && window._pwNodeOverviewMeta && window._pwNodeOverviewMeta.locked) {
					window._pwNodeOverviewMeta.locked[nid] = res.user_edited;
				}
				if (typeof res.uci_changes_count === "number" && window.L && L.ui && L.ui.changes && L.ui.changes.setIndicator) {
					try { L.ui.changes.setIndicator(res.uci_changes_count); } catch (e) {}
				}
				window.pwCloseNodeQuickDrawer();
				if (res.reloading && typeof window.pwMarkServiceReloading === "function") {
					window.pwMarkServiceReloading(6);
				}
				if (window.pwToast) {
					window.pwToast(res.reloading ? "" + _kwlT("Node updated & reloading active core smoothly…") + "" : "" + _kwlT("Node updated.") + "", "ok");
				}
				window.pwSaveNodeListReturnState(nid);
				window.pwRefreshNodeListInPlace(res.group);
			})
			.catch(function() { if (window.pwToast) window.pwToast("" + _kwlT("Network Error") + "", "err"); })
			.finally(function() { if (btn) btn.disabled = false; });
	};

	window.pwRunCompoundNodeCheck = urltest_visible_nodes;

	document.addEventListener("DOMContentLoaded", function() {
		try {
			var sp = new URLSearchParams(window.location.search || "");
			if (sp.get("open_import") === "1") {
				setTimeout(function() {
					if (window.pwOpenOmniboxImport) window.pwOpenOmniboxImport();
				}, 180);
			}
		} catch (e) {}
	});

	document.addEventListener("keydown", function(ev) {
		if (ev.key === "Escape") {
			window.pwCloseNodeQuickDrawer();
		}
	});
