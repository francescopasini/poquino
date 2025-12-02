// GLOBAL SETTINGS

var prizes = [ "Centro", "Full", "Poker", "Esquinas", "Estampa", "Pokeno" ];
var prizesNames = {"Centro":"Centro", "Full":"Full", "Poker":"Poker", "Esquinas":"Esquinas", "Estampa":"Estampa", "Pokeno":"Poquino"};
var bet    = 0.1; // is funnier
var initialPlayerMoney = 5;
var poorPlayerLimit = 1.5;
var maxUndo = 50; // max number of recorded actions

// FUNCTIONS

function initialise()
{
	var players = JSON.parse( localStorage.getItem("players") );
	if(players != null)
	for (var i = 0; i<Object.keys(players).length; i++ )
	{
		var id = Object.keys(players)[i];
		addPlayer(players[id]);
	}
	
	var prizesSaved = JSON.parse( localStorage.getItem("prizes") );
	
	for (var i = 0; i<prizes.length; i++ )
	{
		var id = prizes[i];
		if(prizesSaved != null)
			addPrize(id,prizesSaved[id])
		else
		{
			addPrize(id, 0);
			save([{"item": "prizes", 	"index": id, 	"value": 0}]);
		}
	};
	setIcons();
}

function addPrize(id, money)
{
	var prize = document.createElement("div");
	prize.className = "prize";
	prize.id = id;

	var prizeName = document.createElement("input");
	prizeName.className = "prize-name";
	prizeName.type = "text";
	prizeName.value = prizesNames[id];
	prizeName.readOnly = true;
	prize.appendChild(prizeName);

	var prizePic = document.createElement("img");
	prizePic.className = "prize-pic";
	prizePic.src = "Imgs/"+id+".png";
	prize.appendChild(prizePic);

	var prizeMoney = document.createElement("input");
	prizeMoney.className = "prize-money";
	prizeMoney.type = "number";
	prizeMoney.value = money;
	prizeMoney.readOnly = true;
	prize.appendChild(prizeMoney);
	
	prize.addEventListener("dragstart", dragPrize);
	prize.draggable = true;
	
	var element = document.getElementById("wrap-section-prizes");
	element.appendChild(prize);
}

function addPlayer(playerData)
{
	var player = document.createElement("div");
	player.className = "player";
	player.id = playerData.id;

	var playerName = document.createElement("input");
	playerName.className = "player-name";
	playerName.type = "text";
	playerName.value = playerData.name;
	player.appendChild(playerName);

	var playerPic = document.createElement("img");
	playerPic.className = "player-pic";
	playerPic.src = "Imgs/Player.png";
	player.appendChild(playerPic);

	var playerRemove = document.createElement("img");
	playerRemove.className = "player-remove";
	playerRemove.src = "Imgs/RemovePlayer.png";
	playerRemove.addEventListener("click", removePlayer);
	//playerRemove.z = -1;
	player.appendChild(playerRemove);

	var playerMoney = document.createElement("input");
	playerMoney.className = "player-money";
	playerMoney.type = "number";
	playerMoney.value = playerData.money;
	player.appendChild(playerMoney);
	
	player.addEventListener("dragover", allowPrizeDrop);
	player.addEventListener("drop", dropPrize);
	player.addEventListener("change", saveModification);

	var element = document.getElementById("wrap-section-players");
	element.appendChild(player);
}

function dragPrize(event)
{
	var prizeMoney = event.target.parentElement.getElementsByClassName("prize-money")[0];
	
    event.dataTransfer.setData("number", prizeMoney.value );
	event.dataTransfer.setData("text", event.target.parentElement.id );
}

function dropPrize(event) {
	console.log("dropping prize");
	event.preventDefault();
  	if(event.target.parentElement.className == "player")
    {
    	var prizeMoney = Number(event.dataTransfer.getData("number"));
		var prizeId	   = event.dataTransfer.getData("text");
		var playerId   = event.target.parentElement.id;
		var playerName = event.target.parentElement.getElementsByClassName("player-name")[0].value;

		// Update player's money
  		var playerMoneyEl = event.target.parentElement.getElementsByClassName("player-money")[0];
		var playerMoney = round( Number(playerMoneyEl.value) + prizeMoney );
		playerMoneyEl.value = playerMoney;

		// Update prize's money
		var playerMoneyEl = event.target.parentElement.getElementsByClassName("player-money")[0];
		var element = document.getElementById("wrap-section-prizes");
		var prizes = element.getElementsByClassName("prize");
		for( var i=0; i<prizes.length; i++ )
		{
			if( prizes[i].id == prizeId )
			{
				prizes[i].getElementsByClassName("prize-money")[0].value = 0;
				prizes[i].getElementsByClassName("prize-pic")[0].style.opacity = .3;
				break;
			};
		};	

		var toSave = [
			{ "item": "players", 	"index": playerId,	"value": { "id": playerId, "name": playerName, "money": playerMoney } },
			{ "item": "prizes", 	"index": prizeId, 	"value": 0 }
		];

		save( toSave );
	};
}

function allowPrizeDrop(event) {
  	event.preventDefault();
}

function save( list ){
	savePreviousStatus();
	for( var i=0; i<list.length; i++ )
	{
		var container = JSON.parse( localStorage.getItem(list[i].item) );
		if(container == null)
			container = {};
		container[ list[i].index ] = list[i].value;
		localStorage.setItem(list[i].item, JSON.stringify(container));
	};
	setIcons();
}

function setIcons(){
	var element = document.getElementById("wrap-section-players");
	var players = element.getElementsByClassName("player");

	var allTheSame = true;
	var max = 0;
	var maxId = [];
	var playerMoneyBefore = 0;

	for (var i = 0; i < players.length; i++ ){
		var playerMoney = Number( players[i].getElementsByClassName("player-money")[0].value );
		console.log(playerMoney,max,playerMoney>max);
		if( playerMoney == max )
		{
			maxId.push( players[i].id );
		}
		else if( playerMoney > max )
		{
			console.log("updating max");
			max = playerMoney;
			maxId = [ players[i].id ];
		};
		if( i>0 && playerMoneyBefore != playerMoney )
			allTheSame = false;
		playerMoneyBefore = playerMoney;
		if( playerMoney < poorPlayerLimit && playerMoney >= 6 * bet )
			players[i].getElementsByClassName("player-pic")[0].src = "Imgs/PoorPlayer.png";
		else if( playerMoney < 6 * bet )
			players[i].getElementsByClassName("player-pic")[0].src = "Imgs/Loser.png";
		else
			players[i].getElementsByClassName("player-pic")[0].src = "Imgs/Player.png";
		console.log("player",players[i].id,"money",playerMoney,"max",max,"maxId",maxId);
	};
	if( !allTheSame )
	{
		for (var i = maxId.length - 1; i >= 0; i--) {
			var player = document.getElementById(maxId[i]);
			player.getElementsByClassName("player-pic")[0].src = "Imgs/Winner.png";maxId[i]
		}
	}
}

function saveModification(event){
	if(event.target.parentElement.className == "player")
    {
		var playerId   = event.target.parentElement.id;
		
		// Always save both name and money
		var playerName  = event.target.parentElement.getElementsByClassName("player-name")[0].value;
		var playerMoney = event.target.parentElement.getElementsByClassName("player-money")[0].value;

		save( [ { "item": "players", 	"index": playerId,	"value": { "id": playerId, "name": playerName, "money": playerMoney } } ] );
	};
}

function placeBets(){
	var element = document.getElementById("wrap-section-players");
	var players = element.getElementsByClassName("player");
	element = document.getElementById("wrap-section-prizes");
	var prizes  = element.getElementsByClassName("prize");
	var toSave = [];
	for (var i = 0; i < players.length; i++ )
	{
		var playerMoney = Number(players[i].getElementsByClassName("player-money")[0].value);
		if( playerMoney - 6 * bet >= -0.001 )
		{
			playerMoney = round( playerMoney - 6 * bet );
			players[i].getElementsByClassName("player-money")[0].value = playerMoney;
			var playerName = players[i].getElementsByClassName("player-name")[0].value;
			toSave.push({ "item": "players", 	"index": players[i].id,	"value": { "id": players[i].id, "name": playerName, "money": playerMoney } });
			for (var j = 0; j < prizes.length; j++ )
			{
				var prizeMoney = Number(prizes[j].getElementsByClassName("prize-money")[0].value );
				prizeMoney = round( prizeMoney + bet );
				prizes[j].getElementsByClassName("prize-money")[0].value = prizeMoney;
				toSave.push({"item":"prizes", "index":prizes[j].id, "value":prizeMoney});
			};
			
		};
	};
	for (var i = 0; i < prizes.length; i++ )
	{
		prizes[i].getElementsByClassName("prize-pic")[0].style.opacity = 1;
	};
	save(toSave);
};

function newPlayer()
{
	var id = "Player0"
	var players = JSON.parse( localStorage.getItem("players") );
	if( players != null )
	{
		var max = 0;
		for (var i = 0; i<Object.keys(players).length; i++ )
		{
			var id_n = Number(Object.keys(players)[i].replace("Player",""));
			if(id_n>max)
				max = id_n;
		};
		id = "Player"+(max+1);
	}
	var money = initialPlayerMoney;

	var playerData = { "id": id, "name": id, "money": money };
	
	addPlayer(playerData);
	
	save([{"item": "players", "index": id, "value": playerData}]);
}

function removePlayer(event){
	
	playerName = event.target.parentElement.getElementsByClassName("player-name")[0].value;
	var r = confirm("Are you sure you want to remove "+ playerName + "?");
    if(r==false)
    	return;

    playerId = event.target.parentElement.id;

	var element = document.getElementById("wrap-section-players");
	element.removeChild(event.target.parentElement);
    
    var container = JSON.parse( localStorage.getItem("players") );
	delete container[ playerId ];
	localStorage.setItem("players", JSON.stringify(container));
}


function round(number){
	number = Math.round(number*1e2)/1e2;
	return(number);
}

function clearAll(){
	var r = confirm("Are you sure you want to clear the game?");
    if(r==false)
    	return;
    else
	{
		localStorage.setItem("players",JSON.stringify({}));
		var prizes_stored = {};
		for (var i = 0; i<prizes.length; i++ )
		{
			var id = prizes[i];
			prizes_stored[id] = 0;
		};
		localStorage.setItem("prizes",JSON.stringify(prizes_stored));
	}
    location.reload();
}

function savePreviousStatus(){
	var previous_status = JSON.parse( localStorage.getItem("previous_status") );
	if( previous_status == null)
		previous_status = {};
	var items = ["players","prizes"];
	for( var i=0; i<items.length; i++ )
	{
		var item = items[i];
		var container = JSON.parse( localStorage.getItem(item) );
		if(container == null)
			continue;
		if( previous_status[item] == null )
			previous_status[item] = [];
		previous_status[item].push(container);
		if(previous_status[item].length>maxUndo)
			previous_status[item].splice(0,1);
	};
	localStorage.setItem("previous_status", JSON.stringify(previous_status));
}

function undo(){
    var previous_status = JSON.parse( localStorage.getItem("previous_status") );
    if( previous_status == null)
		return;
	var r = confirm("Undo last action?");
    if(r==false)
    	return;
    var items = ["players","prizes"];
	for( var i=0; i<items.length; i++ )
	{
		var item = items[i];
		var container = previous_status[item][ previous_status[item].length-1 ];
		previous_status[item].splice(-1,1);
		localStorage.setItem("previous_status", JSON.stringify(previous_status));
		localStorage.setItem(item, JSON.stringify(container));
	};    
	location.reload();
}








